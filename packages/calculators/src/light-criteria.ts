import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Light's criteria for pleural effusion (Light RW et al., 1972, PMID 4642731).
// Exudate if at least 1 of 3 is met: protein ratio > 0.5, LDH ratio > 0.6, or pleural
// LDH above two thirds of the upper limit of normal. The score counts the criteria met.

export const LightCriteriaInputs = z.object({
  pleuralProtein: z.coerce.number().min(0).max(150),
  serumProtein: z.coerce.number().min(10).max(150),
  pleuralLdh: z.coerce.number().min(0).max(50000),
  serumLdh: z.coerce.number().min(10).max(50000),
  ldhUpperLimit: z.coerce.number().min(50).max(1000),
});

export type LightCriteriaInput = z.infer<typeof LightCriteriaInputs>;

export function formula(inputs: LightCriteriaInput): number {
  return (
    (inputs.pleuralProtein / inputs.serumProtein > 0.5 ? 1 : 0) +
    (inputs.pleuralLdh / inputs.serumLdh > 0.6 ? 1 : 0) +
    (inputs.pleuralLdh > (2 * inputs.ldhUpperLimit) / 3 ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 0) {
    return {
      tier: "low",
      recommendation:
        "No criterion met: transudate.",
      recommendationCode: "LIGHT_TRANSUDATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "moderate",
    recommendation:
      "At least 1 criterion met: exudate. Look for the cause. Some transudates are misclassified as exudates, so correlate with the clinical picture.",
    recommendationCode: "LIGHT_EXUDATE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof LightCriteriaInputs> = {
  id: "light-criteria",
  inputs: LightCriteriaInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 3 },
  specialty: "pulmonology",
  i18nKey: "lightCriteria",
  fieldsMetadata: {
    pleuralProtein: { widget: "number", min: 0, max: 150, defaultValue: 20 },
    serumProtein: { widget: "number", min: 10, max: 150, defaultValue: 70 },
    pleuralLdh: { widget: "number", min: 0, max: 50000, defaultValue: 80 },
    serumLdh: { widget: "number", min: 10, max: 50000, defaultValue: 200 },
    ldhUpperLimit: { widget: "number", min: 50, max: 1000, defaultValue: 250 },
  },
  references: [
    {
      pmid: "4642731",
      citation:
        "Light RW, Macgregor MI, Luchsinger PC, et al. Pleural effusions: the diagnostic separation of transudates and exudates. Ann Intern Med. 1972;77(4):507-13.",
    },
  ],
};
