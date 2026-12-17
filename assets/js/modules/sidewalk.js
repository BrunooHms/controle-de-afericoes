
export function setupSidewalk() {

    // ELEMENTOS PRINCIPAIS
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
    // NAVEGAÇÃO ENTRE OS PASSEIOS
    // ========================================

    let lastPostInput = null;
    let lastOppositeInput = null;

    // GUARDAR O ÚLTIMO CAMPO SELECIONADO
    postContainer.addEventListener("focusin", (event) => {
        if (event.target.matches("input[data-point]")) {
            lastPostInput = event.target;
        }
    });

    oppositeContainer.addEventListener("focusin", (event) => {
        if (event.target.matches("input[data-point]")) {
            lastOppositeInput = event.target;
        }
    });

    // FOCAR NO CAMPO DE DESTINO
    function focusMeasurement(container, point, row) {

        const targetInput = container.querySelector(
            `input[data-row="${row}"][data-point="${point}"]`
        );

        if (!targetInput) return;

        const targetCard = container.closest(".sidewalk-card");

        if (targetCard) {
            targetCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        targetInput.focus({ preventScroll: true });
    }

    // SETA PARA BAIXO
    // MESMO LADO PONTO 1 → LADO OPOSTO PONTO 1
    // MESMO LADO PONTO 2 → LADO OPOSTO PONTO 2
    function goToOppositeSide() {

        if (!lastPostInput || !postContainer.contains(lastPostInput)) {
            return;
        }

        const point = Number(lastPostInput.dataset.point);
        const row = Number(lastPostInput.dataset.row);

        focusMeasurement(oppositeContainer, point, row);
    }

    // SETA PARA CIMA
    // LADO OPOSTO PONTO 1 → MESMO LADO PONTO 2
    // LADO OPOSTO PONTO 2 → MESMO LADO PONTO 3
    function goToPostSide() {

        if (!lastOppositeInput || !oppositeContainer.contains(lastOppositeInput)) {
            return;
        }

        let point = Number(lastOppositeInput.dataset.point);
        let row = Number(lastOppositeInput.dataset.row);

        // AVANÇAR PARA O PRÓXIMO PONTO
        point++;

        // SE PASSOU DO PONTO 5, IR PARA A PRÓXIMA LINHA
        if (point > 5) {
            point = 1;
            row++;
        }

        focusMeasurement(postContainer, point, row);
    }

    // CRIAR BOTÕES DE NAVEGAÇÃO
    function createNavigationButton(container, direction, action) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = `sidewalk-switch-button sidewalk-switch-${direction}`;

        button.textContent = direction === "down" ? "↓" : "↑";

        button.setAttribute(
            "aria-label",
            direction === "down"
                ? "Ir para o próximo ponto do passeio oposto"
                : "Ir para o próximo ponto do passeio do poste"
        );

        button.title = direction === "down"
            ? "Ir para o passeio oposto"
            : "Avançar para o próximo ponto do passeio do poste";

        button.addEventListener("click", action);

        container.parentElement.insertBefore(
            button,
            container.nextSibling
        );
    }

    createNavigationButton(
        postContainer,
        "down",
        goToOppositeSide
    );

    createNavigationButton(
        oppositeContainer,
        "up",
        goToPostSide
    );

    // ========================================
    // ABRIR E FECHAR A TELA
    // ========================================

    openButton.addEventListener("click", () => {
        screen.classList.remove("hidden");
    });

    backButton.addEventListener("click", () => {
        screen.classList.add("hidden");
    });

    // ========================================
    // TRAVAMENTO DAS MEDIDAS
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
    // FORMATAÇÃO AUTOMÁTICA DOS VALORES DE LUX
    // ========================================

    function formatLuxInput(input) {

        let digits = input.value.replace(/\D/g, "");

        if (digits === "") {
            input.value = "";
            return;
        }

        // REMOVER ZEROS DESNECESSÁRIOS À ESQUERDA
        digits = digits.replace(/^0+(?=\d)/, "");

        // INSERIR DUAS CASAS DECIMAIS AUTOMATICAMENTE
        const value = Number(digits) / 100;

        input.value = value.toFixed(2);
    }

    // ========================================
    // CRIAR PONTOS DE MEDIÇÃO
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

            // CAMPO DE TEXTO PARA PERMITIR FORMATAÇÃO AUTOMÁTICA
            input.type = "text";
            input.inputMode = "numeric";
            input.autocomplete = "off";
            input.placeholder = "Lux";

            input.dataset.row = rowNumber;
            input.dataset.point = i;

            // APLICAR FORMATAÇÃO AUTOMÁTICA
            input.addEventListener("input", () => {
                formatLuxInput(input);
            });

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
    // CRIAR REPRESENTAÇÃO DO PASSEIO
    // ========================================

    function createSidewalk(container, width) {

        const previousValues = getPreviousValues(container);

        container.replaceChildren();

        if (width === "") return;

        const numericWidth = getNumericValue(width);

        if (!Number.isFinite(numericWidth) || numericWidth <= 0) {
            return;
        }

        // IDENTIFICAÇÃO DO POSTE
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

        // INFORMAÇÃO DO VÃO
        if (spanInput.value !== "") {

            const spanInfo = document.createElement("p");

            spanInfo.className = "measurement-span-info";

            spanInfo.textContent =
                `Vão de referência: ${spanInput.value.replace(",", ".")} metros`;

            container.appendChild(spanInfo);
        }

        // CAMPOS DE MEDIÇÃO
        const measurementsGroup = document.createElement("div");

        measurementsGroup.className = "measurement-row";

        createMeasurementRow(
            measurementsGroup,
            1,
            previousValues
        );

        // SEGUNDA LINHA PARA PASSEIOS COM 3 METROS OU MAIS
        if (numericWidth >= 3) {

            createMeasurementRow(
                measurementsGroup,
                2,
                previousValues
            );
        }

        container.appendChild(measurementsGroup);
    }

    // ========================================
    // ATUALIZAR PASSEIOS
    // ========================================

    function updatePostSide() {

        createSidewalk(
            postContainer,
            postWidthInput.value
        );

        lastPostInput = null;
    }

    function updateOppositeSide() {

        createSidewalk(
            oppositeContainer,
            oppositeWidthInput.value
        );

        lastOppositeInput = null;
    }

    // ========================================
    // ATUALIZAR INFORMAÇÃO DO VÃO
    // ========================================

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
    // EVENTOS DOS CAMPOS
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

            // MANTER AS LARGURAS
            updatePostSide();
            updateOppositeSide();

        } else {

            // LIMPAR TODAS AS INFORMAÇÕES
            postWidthInput.value = "";
            oppositeWidthInput.value = "";

            postContainer.replaceChildren();
            oppositeContainer.replaceChildren();

            lastPostInput = null;
            lastOppositeInput = null;
        }
    });

    // ========================================
    // INICIALIZAÇÃO
    // ========================================

    updateLockButton();
}
