
import { APP_CONFIG } from "../config.js";

// VERSÃO DA ESTRUTURA DE CONFIGURAÇÕES
const CONFIG_VERSION = 2;

// REGIONAL QUE JÁ POSSUI DADOS
const DEFAULT_REGIONAL_ID = "regional-oeste";

// LISTA FIXA DE REGIONAIS
const REGIONALS = [
    { id: "regional-hipercentro", name: "Hipercentro" },
    { id: "regional-centro-sul", name: "Centro-Sul" },
    { id: "regional-barreiro", name: "Barreiro" },
    { id: "regional-leste", name: "Leste" },
    { id: "regional-nordeste", name: "Nordeste" },
    { id: "regional-noroeste", name: "Noroeste" },
    { id: "regional-norte", name: "Norte" },
    { id: "regional-oeste", name: "Oeste" },
    { id: "regional-pampulha", name: "Pampulha" },
    { id: "regional-venda-nova", name: "Venda Nova" }
];

// CRIAR CONFIGURAÇÃO VAZIA
function createEmptyDemand() {
    return {
        name: "",
        remaining: {
            malhas: 0,
            vias: 0
        },
        dailyTargets: {
            malhas: 0,
            vias: 0
        }
    };
}

// CRIAR UMA REGIONAL
function createRegional(name, id) {
    return {
        id,
        name,
        demand: createEmptyDemand(),
        days: {}
    };
}

// CRIAR TODAS AS REGIONAIS
function createDefaultRegionals() {
    const regionals = {};

    REGIONALS.forEach(regional => {
        regionals[regional.id] = createRegional(
            regional.name,
            regional.id
        );
    });

    return regionals;
}

// CRIAR ESTRUTURA INICIAL
function createDefaultData() {
    return {
        configVersion: CONFIG_VERSION,
        activeRegionalId: DEFAULT_REGIONAL_ID,
        regionals: createDefaultRegionals()
    };
}

// COMPLETAR CONFIGURAÇÕES SEM PERDER DADOS
function normalizeDemand(demand) {
    const defaults = APP_CONFIG.defaultDemand;

    return {
        ...structuredClone(defaults),
        ...demand,

        remaining: {
            ...defaults.remaining,
            ...demand?.remaining
        },

        dailyTargets: {
            ...defaults.dailyTargets,
            ...demand?.dailyTargets
        }
    };
}

// GARANTIR QUE TODAS AS REGIONAIS EXISTAM
function normalizeRegionals(savedRegionals = {}) {
    const regionals = createDefaultRegionals();

    REGIONALS.forEach(({ id, name }) => {
        const savedRegional = savedRegionals[id];

        if (!savedRegional) return;

        regionals[id] = {
            ...regionals[id],
            ...savedRegional,
            id,
            name,
            demand: normalizeDemand(savedRegional.demand),
            days: savedRegional.days || {}
        };
    });

    return regionals;
}

// ADICIONAR COMPATIBILIDADE COM O CÓDIGO ATUAL
function attachActiveRegionalAccess(data) {
    Object.defineProperties(data, {
        demand: {
            get() {
                return data.regionals[data.activeRegionalId]?.demand;
            },
            enumerable: false
        },

        days: {
            get() {
                return data.regionals[data.activeRegionalId]?.days;
            },
            enumerable: false
        }
    });

    return data;
}

// OBTER DADOS DA REGIONAL ATIVA
export function getActiveRegionalData(data) {
    return data.regionals[data.activeRegionalId];
}

// ALTERAR REGIONAL ATIVA
export function setActiveRegional(data, regionalId) {
    if (!data.regionals[regionalId]) {
        throw new Error("Regional não encontrada.");
    }

    data.activeRegionalId = regionalId;
}

// CARREGAR DADOS
export function loadData() {
    try {
        const saved = localStorage.getItem(APP_CONFIG.storageKey);

        // PRIMEIRO ACESSO
        if (!saved) {
            return attachActiveRegionalAccess(
                createDefaultData()
            );
        }

        const parsed = JSON.parse(saved);

        let data;

        // DADOS JÁ NO FORMATO DE REGIONAIS
        if (parsed.regionals) {
            const regionals = normalizeRegionals(parsed.regionals);

            // MIGRAÇÃO ÚNICA DAS CONFIGURAÇÕES
            if ((parsed.configVersion || 1) < CONFIG_VERSION) {

                REGIONALS.forEach(regional => {

                    // PRESERVAR CONFIGURAÇÕES DA OESTE
                    if (regional.id === DEFAULT_REGIONAL_ID) {
                        return;
                    }

                    // ZERAR CONFIGURAÇÕES DAS OUTRAS REGIONAIS
                    regionals[regional.id].demand =
                        createEmptyDemand();

                });

                console.info(
                    "Configurações das regionais atualizadas."
                );
            }

            const activeRegionalId = regionals[parsed.activeRegionalId]
                ? parsed.activeRegionalId
                : DEFAULT_REGIONAL_ID;

            data = {
                configVersion: CONFIG_VERSION,
                activeRegionalId,
                regionals
            };

        } else {
            // MIGRAR FORMATO ANTIGO PARA A REGIONAL OESTE
            const regionals = createDefaultRegionals();

            regionals[DEFAULT_REGIONAL_ID].demand =
                normalizeDemand(parsed.demand);

            regionals[DEFAULT_REGIONAL_ID].days =
                parsed.days || {};

            data = {
                configVersion: CONFIG_VERSION,
                activeRegionalId: DEFAULT_REGIONAL_ID,
                regionals
            };

            console.info(
                "Dados antigos migrados para a Regional Oeste."
            );
        }

        return attachActiveRegionalAccess(data);

    } catch (error) {
        console.error("Erro ao carregar dados:", error);

        alert(
            "Não foi possível carregar os dados salvos. " +
            "Verifique o armazenamento antes de continuar."
        );

        return attachActiveRegionalAccess(createDefaultData());
    }
}

// SALVAR DADOS
export function saveData(data) {
    try {
        const dataToSave = {
            configVersion: CONFIG_VERSION,
            activeRegionalId: data.activeRegionalId,
            regionals: data.regionals
        };

        localStorage.setItem(
            APP_CONFIG.storageKey,
            JSON.stringify(dataToSave)
        );

        return true;

    } catch (error) {
        console.error("Erro ao salvar dados:", error);

        alert("Não foi possível salvar os dados.");

        return false;
    }
}
