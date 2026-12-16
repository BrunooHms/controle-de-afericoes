
export function setupSidewalk() {

    const openButton = document.getElementById("open-sidewalk");
    const backButton = document.getElementById("back-sidewalk");
    const screen = document.getElementById("sidewalk-screen");

    const spanInput = document.getElementById("span-length");
    const postWidthInput = document.getElementById("width-post");
    const oppositeWidthInput = document.getElementById("width-opposite");

    const postContainer = document.getElementById("post-side-measurements");
    const oppositeContainer = document.getElementById("opposite-side-measurements");

    const clearButton = document.getElementById("clear-sidewalk");
    const lockButton = document.getElementById("lock-sidewalk");

    if (
        !openButton || !backButton || !screen ||
        !spanInput || !postWidthInput || !oppositeWidthInput ||
        !postContainer || !oppositeContainer || !clearButton
    ) {
        console.error("Elementos da aferição de passeios não encontrados.");
        return;
    }

    let measurementsLocked = false;

    // ========================================
    // NAVEGAÇÃO INDIVIDUAL POR PASSEIO
    // ========================================

    function createNavigation(container) {

        const navigation = document.createElement("div");
        navigation.className = "sidewalk-navigation";

        const previousButton = document.createElement("button");
        previousButton.type = "button";
        previousButton.className = "navigation-arrow";
        previousButton.textContent = "←";
        previousButton.setAttribute("aria-label", "Campo anterior");

        const info = document.createElement("span");
        info.className = "navigation-info";
        info.textContent = "Campo 0 de 0";

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "navigation-arrow";
        nextButton.textContent = "→";
        nextButton.setAttribute("aria-label", "Próximo campo");

        navigation.append(previousButton, info, nextButton);

        // COLOCAR AS SETAS DENTRO DO CARTÃO DO PASSEIO
        container.parentElement.insertBefore(navigation, container);

        let currentIndex = 0;

        function getInputs() {
            return [...container.querySelectorAll(".measurement-point input")];
        }

        function update() {
            const inputs = getInputs();

            if (inputs.length === 0) {
                currentIndex = 0;
                info.textContent = "Campo 0 de 0";
                previousButton.disabled = true;
                nextButton.disabled = true;
                return;
            }

            currentIndex = Math.min(currentIndex, inputs.length - 1);

            info.textContent = `Campo ${currentIndex + 1} de ${inputs.length}`;

            previousButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex === inputs.length - 1;
        }

        function focusInput(index) {
            const inputs = getInputs();

            if (index < 0 || index >= inputs.length) return;

            currentIndex = index;
            inputs[index].focus();
            inputs[index].select();

            update();
        }

        previousButton.addEventListener("click", () => {
            focusInput(currentIndex - 1);
        });

        nextButton.addEventListener("click", () => {
            focusInput(currentIndex + 1);
        });

        container.addEventListener("focusin", event => {
            if (!event.target.matches(".measurement-point input")) return;

            const inputs = getInputs();
            const index = inputs.indexOf(event.target);

            if (index !== -1) {
                currentIndex = index;
                update();
            }
        });

        return {
            update,
            reset() {
                currentIndex = 0;
                update();
            }
        };
    }

    const postNavigation = createNavigation(postContainer);
    const oppositeNavigation = createNavigation(oppositeContainer);

    // ========================================
    // ABRIR E FECHAR
    // ========================================

    openButton.addEventListener("click", () => {
        screen.classList.remove("hidden");
        postNavigation.update();
        oppositeNavigation.update();
    });

    backButton.addEventListener("click", () => {
        screen.classList.add("hidden");
    });

    // ========================================
    // TRAVAMENTO
    // ========================================

    function updateLockButton() {
        if (!lockButton) return;

        lockButton.textContent = measurementsLocked
            ? "🔒 Medidas dos passeios travadas"
            : "🔓 Travar medidas dos passeios";

        lockButton.classList.toggle("active", measurementsLocked);

        lockButton.setAttribute(
            "aria-pressed",
            String(measurementsLocked)
        );
    }

    if (lockButton) {
        lockButton.addEventListener("click", () => {
            measurementsLocked = !measurementsLocked;
            updateLockButton();
        });
    }

    // ========================================
    // FUNÇÕES AUXILIARES
    // ========================================

    function getNumericValue(value) {
        return Number(String(value).replace(",", "."));
    }

    function getPreviousValues(container) {
        const values = {};

        container.querySelectorAll("input").forEach(input => {
            const key = `${input.dataset.row}-${input.dataset.point}`;
            values[key] = input.value;
        });

        return values;
    }

    // ========================================
    // CRIAR PONTOS
    // ========================================

    function createMeasurementRow(container, rowNumber, previousValues) {

        const grid = document.createElement("div");
        grid.className = "measurement-grid";

        for (let i = 1; i <= 5; i++) {

            const point = document.createElement("div");
            point.className = "measurement-point";

            const label = document.createElement("label");
            label.textContent = `Ponto ${i}`;

            const input = document.createElement("input");

            input.type = "number";
            input.min = "0";
            input.step = "any";
            input.inputMode = "decimal";
            input.placeholder = "Lux";

            input.dataset.row = rowNumber;
            input.dataset.point = i;

            const key = `${rowNumber}-${i}`;

            if (previousValues[key] !== undefined) {
                input.value = previousValues[key];
            }

            point.append(label, input);
            grid.appendChild(point);
        }

        container.appendChild(grid);
    }

    // ========================================
    // CRIAR PASSEIO
    // ========================================

    function createSidewalk(container, width, navigation) {

        const previousValues = getPreviousValues(container);

        container.replaceChildren();

        if (width === "") {
            navigation.reset();
            return;
        }

        const numericWidth = getNumericValue(width);

        if (!Number.isFinite(numericWidth) || numericWidth <= 0) {
            navigation.reset();
            return;
        }

        const direction = document.createElement("div");
        direction.className = "measurement-direction";

        const pole = document.createElement("span");
        pole.className = "measurement-pole";
        pole.textContent = "💡 POSTE";

        const arrow = document.createElement("span");
        arrow.className = "measurement-arrow";
        arrow.textContent = "→ Sentido das marcações";

        direction.append(pole, arrow);
        container.appendChild(direction);

        if (spanInput.value !== "") {
            const spanInfo = document.createElement("p");

            spanInfo.className = "measurement-span-info";
            spanInfo.textContent =
                `Vão de referência: ${spanInput.value.replace(",", ".")} metros`;

            container.appendChild(spanInfo);
        }

        const measurementsGroup = document.createElement("div");
        measurementsGroup.className = "measurement-row";

        createMeasurementRow(measurementsGroup, 1, previousValues);

        if (numericWidth >= 3) {
            createMeasurementRow(measurementsGroup, 2, previousValues);
        }

        container.appendChild(measurementsGroup);

        navigation.reset();
    }

    function updatePostSide() {
        createSidewalk(
            postContainer,
            postWidthInput.value,
            postNavigation
        );
    }

    function updateOppositeSide() {
        createSidewalk(
            oppositeContainer,
            oppositeWidthInput.value,
            oppositeNavigation
        );
    }

    function updateSpanInfo() {
        document.querySelectorAll(".measurement-span-info").forEach(info => {
            if (spanInput.value === "") {
                info.remove();
            } else {
                info.textContent =
                    `Vão de referência: ${spanInput.value.replace(",", ".")} metros`;
            }
        });
    }

    // ========================================
    // EVENTOS
    // ========================================

    postWidthInput.addEventListener("input", updatePostSide);
    oppositeWidthInput.addEventListener("input", updateOppositeSide);
    spanInput.addEventListener("input", updateSpanInfo);

    // ========================================
    // LIMPAR AFERIÇÃO
    // ========================================

    clearButton.addEventListener("click", () => {

        const confirmation = confirm(
            measurementsLocked
                ? "Deseja limpar a distância do vão e os valores de Lux, mantendo as larguras dos passeios?"
                : "Deseja limpar todos os campos desta aferição?"
        );

        if (!confirmation) return;

        spanInput.value = "";

        if (measurementsLocked) {

            postContainer.replaceChildren();
            oppositeContainer.replaceChildren();

            updatePostSide();
            updateOppositeSide();

        } else {

            postWidthInput.value = "";
            oppositeWidthInput.value = "";

            postContainer.replaceChildren();
            oppositeContainer.replaceChildren();

            postNavigation.reset();
            oppositeNavigation.reset();
        }
    });

    updateLockButton();
    postNavigation.update();
    oppositeNavigation.update();
}
