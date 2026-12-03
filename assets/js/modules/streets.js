
import { sumMalhas } from "../utils/calculations.js";

// CLASSIFICAÇÕES DISPONÍVEIS
const STREET_TYPES = {
    STANDARD: "standard",
    RISK: "risk",
    NO_STANDARD_SPAN: "no-standard-span"
};

// Buscar ruas de uma data
export function getDailyStreets(data, date) {
    return data.days?.[date] || [];
}

// Verificar classificação da rua
function normalizeStreetType(streetType) {
    const validTypes = Object.values(STREET_TYPES);

    return validTypes.includes(streetType)
        ? streetType
        : STREET_TYPES.STANDARD;
}

// Verificar quantidade de malhas
function validateQuantity(quantity, streetType) {

    // Ruas não padrão sempre possuem zero malhas
    if (streetType !== STREET_TYPES.STANDARD) {
        return 0;
    }

    if (
        quantity === "" ||
        quantity === null ||
        quantity === undefined ||
        !Number.isSafeInteger(Number(quantity)) ||
        Number(quantity) < 0
    ) {
        throw new Error("Informe uma quantidade válida de malhas.");
    }

    return Number(quantity);
}

// Cadastrar rua
export function addStreet(data, date, name, quantity, streetType = "standard") {

    if (!date || !name || !name.trim()) {
        throw new Error("Informe a data e o nome da rua.");
    }

    const type = normalizeStreetType(streetType);
    const malhas = validateQuantity(quantity, type);

    if (!data.days) {
        data.days = {};
    }

    if (!data.days[date]) {
        data.days[date] = [];
    }

    data.days[date].push({
        id: crypto.randomUUID(),
        name: name.trim(),
        malhas,
        type
    });
}

// Editar rua
export function editStreet(
    data,
    date,
    id,
    name,
    quantity,
    streetType = "standard"
) {

    const streets = getDailyStreets(data, date);
    const street = streets.find(item => item.id === id);

    if (!street) {
        throw new Error("Rua não encontrada.");
    }

    if (!name || !name.trim()) {
        throw new Error("Informe o nome da rua.");
    }

    const type = normalizeStreetType(streetType);
    const malhas = validateQuantity(quantity, type);

    street.name = name.trim();
    street.malhas = malhas;
    street.type = type;
}

// Excluir rua
export function deleteStreet(data, date, id) {

    if (!data.days || !data.days[date]) return;

    data.days[date] = data.days[date].filter(
        street => street.id !== id
    );
}

// Obter descrição da classificação
function getStreetTypeLabel(street) {

    const type = normalizeStreetType(street.type);

    switch (type) {
        case STREET_TYPES.RISK:
            return "Área de risco";

        case STREET_TYPES.NO_STANDARD_SPAN:
            return "Sem vão padrão";

        default:
            return "Rua padrão";
    }
}

// Exibir lista de ruas
export function renderStreets(data, date) {

    const container = document.getElementById("street-list");

    const streets = getDailyStreets(data, date);

    container.replaceChildren();

    if (streets.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";
        empty.textContent =
            "Nenhuma rua registrada nesta data.";

        container.appendChild(empty);
    }

    streets.forEach((street, index) => {

        const item = document.createElement("div");
        item.className = "street-item";

        const info = document.createElement("div");
        info.className = "street-info";

        const name = document.createElement("strong");
        name.textContent = `${index + 1}. ${street.name}`;

        const type = document.createElement("small");
        type.className = "street-type-label";
        type.textContent = getStreetTypeLabel(street);

        const quantity = document.createElement("small");
        quantity.textContent = `${street.malhas ?? 0} malhas`;

        info.append(name, type, quantity);

        const actions = document.createElement("div");
        actions.className = "street-actions";

        const editButton = document.createElement("button");

        editButton.className = "btn-small";
        editButton.textContent = "Editar";
        editButton.dataset.action = "edit";
        editButton.dataset.id = street.id;

        const deleteButton = document.createElement("button");

        deleteButton.className = "btn-small btn-danger";
        deleteButton.textContent = "Excluir";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = street.id;

        actions.append(editButton, deleteButton);

        item.append(info, actions);

        container.appendChild(item);
    });

    // Atualizar totais do dia
    document.getElementById("street-count").textContent =
        `${streets.length} vias`;

    document.getElementById("street-total").textContent =
        `${sumMalhas(streets)} malhas`;
}
