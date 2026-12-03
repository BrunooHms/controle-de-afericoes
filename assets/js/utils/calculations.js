
export function sumMalhas(streets) {
    return streets.reduce((total, street) => {
        const isStandard =
            !street.type || street.type === "standard";

        if (!isStandard) {
            return total;
        }

        return total + Number(street.malhas || 0);
    }, 0);
}

export function calculateProduction(data) {
    const allStreets = Object.values(data.days).flat();

    return {
        malhas: sumMalhas(allStreets),
        vias: allStreets.length
    };
}

export function calculateRemaining(initial, realized) {
    return Math.max(0, initial - realized);
}

export function calculatePercentage(realized, initial) {
    if (initial <= 0) return 0;

    return Math.min(100, (realized / initial) * 100);
}
