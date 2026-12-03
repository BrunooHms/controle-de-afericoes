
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

    // NOVO BOTÃO DE TRAVAMENTO
    const lockButton = document.getElementById("lock-sidewalk");

    // VALIDAR ELEMENTOS DO HTML
    if (
        !openButton || !backButton || !screen ||
        !spanInput || !postWidthInput || !oppositeWidthInput ||
        !postContainer || !oppositeContainer || !clearButton
    ) {
        console.error("Elementos da aferição de passeios não encontrados.");
        return;
    }

    // ESTADO DO TRAVAMENTO
    let measurementsLocked = false;

    // ATUALIZAR VISUAL DO BOTÃO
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

    // ABRIR A TELA
    openButton.addEventListener("click", () => {
        screen.classList.remove("hidden");
    });

    // VOLTAR AO DASHBOARD
    backButton.addEventListener("click", () => {
        screen.classList.add("hidden");
    });

    // CONVERTER VALORES DECIMAIS
    function getNumericValue(value) {
        return Number(String(value).replace(",", "."));
    }

    // CAPTURAR VALORES JÁ DIGITADOS
    function getPreviousValues(container) {
        const previousValues = {};

        container.querySelectorAll("input").forEach(input => {
            const key = `${input.dataset.row}-${input.dataset.point}`;
            previousValues[key] = input.value;
        });

        return previousValues;
    }

    // GERAR CINCO PONTOS DE MEDIÇÃO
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

            label.appendChild(input);
            point.appendChild(label);
            grid.appendChild(point);
        }

        container.appendChild(grid);
    }

    // GERAR A REPRESENTAÇÃO DO PASSEIO
    function createSidewalk(container, width) {

        const previousValues = getPreviousValues(container);

        container.replaceChildren();

        if (width === "") return;

        const numericWidth = getNumericValue(width);

        if (!Number.isFinite(numericWidth) || numericWidth <= 0) {
            return;
        }

        // REPRESENTAÇÃO DO POSTE E SENTIDO DAS MARCAÇÕES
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

        // EXIBIR TAMANHO DO VÃO
        if (spanInput.value !== "") {
            const spanInfo = document.createElement("p");
            spanInfo.className = "measurement-span-info";
            spanInfo.textContent =
                `Vão de referência: ${spanInput.value.replace(",", ".")} metros`;

            container.appendChild(spanInfo);
        }

        // BLOCO DAS MEDIÇÕES
        const measurementsGroup = document.createElement("div");
        measurementsGroup.className = "measurement-row";

        createMeasurementRow(
            measurementsGroup,
            1,
            previousValues
        );

        if (numericWidth >= 3) {
            createMeasurementRow(
                measurementsGroup,
                2,
                previousValues
            );
        }

        container.appendChild(measurementsGroup);
    }

    // ATUALIZAR LADO DO POSTE
    function updatePostSide() {
        createSidewalk(postContainer, postWidthInput.value);
    }

    // ATUALIZAR LADO OPOSTO
    function updateOppositeSide() {
        createSidewalk(oppositeContainer, oppositeWidthInput.value);
    }

    // ATUALIZAR TEXTO DO VÃO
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

    // ATIVAR OU DESATIVAR TRAVAMENTO
    if (lockButton) {
        lockButton.addEventListener("click", () => {
            measurementsLocked = !measurementsLocked;
            updateLockButton();
        });
    }

    // EVENTOS DOS CAMPOS
    postWidthInput.addEventListener("input", updatePostSide);
    oppositeWidthInput.addEventListener("input", updateOppositeSide);
    spanInput.addEventListener("input", updateSpanInfo);

    // LIMPAR AFERIÇÃO
    clearButton.addEventListener("click", () => {

        const confirmation = confirm(
            measurementsLocked
                ? "Deseja limpar a distância do vão e os valores de lux, mantendo as larguras dos passeios?"
                : "Deseja limpar todos os campos desta aferição?"
        );

        if (!confirmation) return;

        // LIMPAR DISTÂNCIA DO VÃO
        spanInput.value = "";

        if (measurementsLocked) {

            // MANTER AS LARGURAS
            // LIMPAR OS VALORES DE LUX
            postContainer.replaceChildren();
            oppositeContainer.replaceChildren();

            // RECRIAR OS PONTOS VAZIOS
            updatePostSide();
            updateOppositeSide();

        } else {

            // LIMPAR TUDO
            postWidthInput.value = "";
            oppositeWidthInput.value = "";

            postContainer.replaceChildren();
            oppositeContainer.replaceChildren();
        }
    });

    // ESTADO INICIAL DO BOTÃO
    updateLockButton();
}
