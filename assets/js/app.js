
import {
    loadData,
    saveData,
    setActiveRegional
} from "./services/storage.js";

import { getCurrentDate } from "./utils/dates.js";

import {
    addStreet,
    editStreet,
    deleteStreet,
    renderStreets
} from "./modules/streets.js";

import { updateDashboard } from "./modules/dashboard.js";
import { setupSettings } from "./modules/settings.js";
import { setupSidewalk } from "./modules/sidewalk.js";

// CARREGAR OS DADOS SALVOS
const data = loadData();

// ELEMENTOS DA INTERFACE
const dateInput = document.getElementById("selected-date");
const streetForm = document.getElementById("street-form");
const streetList = document.getElementById("street-list");

const streetNameInput = document.getElementById("street-name");
const streetQuantityInput = document.getElementById("street-quantity");
const streetTypeInput = document.getElementById("street-type");

// SELETOR DE REGIONAIS
const regionalSelect = document.getElementById("regional-select");

// DEFINIR DATA INICIAL
let lastKnownCurrentDate = getCurrentDate();

dateInput.value = lastKnownCurrentDate;

// OBTER DATA SELECIONADA
function getSelectedDate() {
    return dateInput.value;
}

// VERIFICAR SE A RUA POSSUI CONTAGEM DE MALHAS
function isStandardStreet(type) {
    return type === "standard";
}

// CONTROLAR CAMPO DE QUANTIDADE DE MALHAS
function updateQuantityField() {
    const standard = isStandardStreet(streetTypeInput.value);

    streetQuantityInput.disabled = !standard;
    streetQuantityInput.required = standard;

    if (!standard) {
        streetQuantityInput.value = 0;
        streetQuantityInput.placeholder = "Não se aplica";
    } else {
        streetQuantityInput.value = "";
        streetQuantityInput.placeholder = "Ex.: 11";
    }
}

// ATUALIZAR TODA A INTERFACE
function refresh() {
    const date = getSelectedDate();

    updateDashboard(data, date);
    renderStreets(data, date);

    saveData(data);
}

// PREENCHER SELETOR DE REGIONAIS
function renderRegionalOptions() {
    if (!regionalSelect) {
        console.warn(
            "Seletor de regionais não encontrado no HTML."
        );
        return;
    }

    regionalSelect.replaceChildren();

    Object.values(data.regionals).forEach(regional => {
        const option = document.createElement("option");

        option.value = regional.id;
        option.textContent = regional.name;

        regionalSelect.appendChild(option);
    });

    regionalSelect.value = data.activeRegionalId;
}

// TROCAR REGIONAL ATIVA
function changeRegional(regionalId) {
    if (!data.regionals[regionalId]) {
        alert("Regional não encontrada.");
        regionalSelect.value = data.activeRegionalId;
        return;
    }

    try {
        // SALVAR OS DADOS DA REGIONAL ATUAL
        const saved = saveData(data);

        if (!saved) {
            regionalSelect.value = data.activeRegionalId;
            return;
        }

        // ATUALIZAR REGIONAL ATIVA
        setActiveRegional(data, regionalId);

        // VOLTAR PARA A DATA ATUAL
        const currentDate = getCurrentDate();

        dateInput.value = currentDate;
        lastKnownCurrentDate = currentDate;

        // LIMPAR FORMULÁRIO DE CADASTRO
        streetForm.reset();
        updateQuantityField();

        // ATUALIZAR TODA A INTERFACE
        refresh();

    } catch (error) {
        alert(error.message);
        regionalSelect.value = data.activeRegionalId;
    }
}

// VERIFICAR MUDANÇA DE DIA
function checkDateChange() {
    const currentDate = getCurrentDate();

    if (currentDate === lastKnownCurrentDate) {
        return;
    }

    const previousDate = lastKnownCurrentDate;

    lastKnownCurrentDate = currentDate;

    if (dateInput.value === previousDate) {
        dateInput.value = currentDate;
        refresh();
    }
}

// VERIFICAR A DATA PERIODICAMENTE
setInterval(checkDateChange, 30000);

// VERIFICAR A DATA AO VOLTAR PARA A ABA
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        checkDateChange();
    }
});

// VERIFICAR A DATA AO RETORNAR AO APLICATIVO
window.addEventListener("focus", checkDateChange);

// ALTERAR CAMPO DE MALHAS AO MUDAR A CLASSIFICAÇÃO
streetTypeInput.addEventListener("change", updateQuantityField);

// EVENTO DE TROCA DE REGIONAL
if (regionalSelect) {
    regionalSelect.addEventListener("change", () => {
        changeRegional(regionalSelect.value);
    });
}

// CADASTRO DE RUA
streetForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = streetNameInput.value.trim();
    const type = streetTypeInput.value;

    const quantity = isStandardStreet(type)
        ? streetQuantityInput.value
        : 0;

    try {
        addStreet(
            data,
            getSelectedDate(),
            name,
            quantity,
            type
        );

        streetForm.reset();
        updateQuantityField();

        refresh();

    } catch (error) {
        alert(error.message);
    }
});

// EDITAR E EXCLUIR RUAS
streetList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;
    const date = getSelectedDate();

    if (action === "edit") {
        const street = data.days[date]?.find(
            item => item.id === id
        );

        if (!street) return;

        const name = prompt(
            "Nome da rua:",
            street.name
        );

        if (name === null) return;

        const currentType = street.type || "standard";

        const typeChoice = prompt(
            "Classificação da rua:\n\n" +
            "1 - Rua padrão\n" +
            "2 - Área de risco\n" +
            "3 - Sem vão padrão\n\n" +
            "Digite o número correspondente:",
            currentType === "standard"
                ? "1"
                : currentType === "risk"
                    ? "2"
                    : "3"
        );

        if (typeChoice === null) return;

        const types = {
            "1": "standard",
            "2": "risk",
            "3": "no-standard-span"
        };

        const type = types[typeChoice.trim()];

        if (!type) {
            alert("Classificação inválida.");
            return;
        }

        let quantity = 0;

        if (isStandardStreet(type)) {
            const quantityInput = prompt(
                "Quantidade de malhas:",
                street.malhas ?? 0
            );

            if (quantityInput === null) return;

            quantity = quantityInput;
        }

        try {
            editStreet(
                data,
                date,
                id,
                name,
                quantity,
                type
            );

            refresh();

        } catch (error) {
            alert(error.message);
        }
    }

    if (action === "delete") {
        const confirmation = confirm(
            "Deseja realmente excluir esta rua?"
        );

        if (!confirmation) return;

        deleteStreet(data, date, id);

        refresh();
    }
});

// ALTERAR DATA MANUALMENTE
dateInput.addEventListener("change", refresh);

// INICIALIZAR CONFIGURAÇÕES
setupSettings(data, refresh);

// INICIALIZAR AFERIÇÃO DE PASSEIOS
setupSidewalk();

// INICIALIZAR APLICATIVO
renderRegionalOptions();
updateQuantityField();
refresh();
