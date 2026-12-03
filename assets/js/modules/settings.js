
export function setupSettings(data, onSave) {

    const toggleButton =
        document.getElementById("toggle-settings");

    const closeButton =
        document.getElementById("close-settings");

    const panel =
        document.getElementById("settings-panel");

    const saveButton =
        document.getElementById("save-settings");

    // ABRIR CONFIGURAÇÕES
    toggleButton.addEventListener("click", () => {

        panel.classList.toggle("hidden");

        if (!panel.classList.contains("hidden")) {
            loadSettings(data);
        }
    });

    // FECHAR CONFIGURAÇÕES
    closeButton.addEventListener("click", () => {
        panel.classList.add("hidden");
    });

    // SALVAR CONFIGURAÇÕES
    saveButton.addEventListener("click", () => {

        const name = document
            .getElementById("setting-name")
            .value.trim();

        const fields = [
            "setting-malhas",
            "setting-vias",
            "setting-daily-malhas",
            "setting-daily-vias"
        ];

        const values = fields.map(id =>
            document.getElementById(id).value
        );

        // VALIDAR NOME
        if (!name) {
            alert("Informe o nome da demanda.");
            return;
        }

        // VALIDAR VALORES
        if (values.some(value =>
            value === "" ||
            !Number.isSafeInteger(Number(value)) ||
            Number(value) < 0
        )) {
            alert("Informe valores válidos.");
            return;
        }

        // ATUALIZAR CONFIGURAÇÕES DA REGIONAL ATIVA
        const demand = data.demand;

        demand.name = name;

        demand.remaining = {
            malhas: Number(values[0]),
            vias: Number(values[1])
        };

        demand.dailyTargets = {
            malhas: Number(values[2]),
            vias: Number(values[3])
        };

        // ATUALIZAR DASHBOARD E SALVAR
        onSave();

        panel.classList.add("hidden");

        alert("Configurações atualizadas!");
    });
}

// CARREGAR CONFIGURAÇÕES DA REGIONAL ATIVA
function loadSettings(data) {

    const demand = data.demand;

    document.getElementById("setting-name").value =
        demand.name;

    document.getElementById("setting-malhas").value =
        demand.remaining.malhas;

    document.getElementById("setting-vias").value =
        demand.remaining.vias;

    document.getElementById("setting-daily-malhas").value =
        demand.dailyTargets.malhas;

    document.getElementById("setting-daily-vias").value =
        demand.dailyTargets.vias;
}
