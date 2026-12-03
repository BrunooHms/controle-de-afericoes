
import {
    calculateProduction,
    calculateRemaining,
    calculatePercentage,
    sumMalhas
} from "../utils/calculations.js";

export function updateDashboard(data, selectedDate) {

    const production = calculateProduction(data);

    const remaining = data.demand.remaining;
    const dailyTargets = data.demand.dailyTargets;

    const dailyStreets = data.days[selectedDate] || [];

    const dailyMalhas = sumMalhas(dailyStreets);
    const dailyVias = dailyStreets.length;

    // Nome da demanda
    document.getElementById("demand-name").textContent =
        data.demand.name;

    // Produção acumulada
    document.getElementById("total-malhas").textContent =
        production.malhas;

    document.getElementById("total-vias").textContent =
        production.vias;

    // Saldo restante
    const remainingMalhas = calculateRemaining(
        remaining.malhas,
        production.malhas
    );

    const remainingVias = calculateRemaining(
        remaining.vias,
        production.vias
    );

    document.getElementById("remaining-malhas").textContent =
        remainingMalhas;

    document.getElementById("remaining-vias").textContent =
        remainingVias;

    // Progresso geral
    updateProgress(
        "progress-malhas",
        "progress-malhas-text",
        production.malhas,
        remaining.malhas
    );

    updateProgress(
        "progress-vias",
        "progress-vias-text",
        production.vias,
        remaining.vias
    );

    // Produção diária
    document.getElementById("daily-malhas").textContent =
        dailyMalhas;

    document.getElementById("daily-vias").textContent =
        dailyVias;

    updateProgress(
        "daily-malhas-progress",
        "daily-malhas-text",
        dailyMalhas,
        dailyTargets.malhas
    );

    updateProgress(
        "daily-vias-progress",
        "daily-vias-text",
        dailyVias,
        dailyTargets.vias
    );
}

function updateProgress(barId, textId, value, target) {

    const percentage = calculatePercentage(value, target);

    document.getElementById(barId).style.width =
        `${percentage}%`;

    document.getElementById(textId).textContent =
        `${value} / ${target} (${percentage.toFixed(1)}%)`;
}
