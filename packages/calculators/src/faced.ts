import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// FACED score for non-cystic-fibrosis bronchiectasis (Martinez-Garcia MA et al., 2014,
// PMID 24232697).

export const FacedInputs = z.object({
  fev1Below50: z.boolean(),
  age70: z.boolean(),
  pseudomonas: z.boolean(),
  lobes3: z.boolean(),
  dyspnoea: z.boolean(),
});

export type FacedInput = z.infer<typeof FacedInputs>;

export function formula(inputs: FacedInput): number {
  return (
    (inputs.fev1Below50 ? 2 : 0) +
    (inputs.age70 ? 2 : 0) +
    (inputs.pseudomonas ? 1 : 0) +
    (inputs.lobes3 ? 1 : 0) +
    (inputs.dyspnoea ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 2) {
    return {
      tier: "low",
      recommendation:
        "Mild bronchiectasis (0-2 points).",
      recommendationCode: "FACED_MILD",
      evidenceGrade: "B",
    };
  }
  if (score <= 4) {
    return {
      tier: "moderate",
      recommendation:
        "Moderate bronchiectasis (3-4 points). Review airway clearance, microbiology and exacerbations.",
      recommendationCode: "FACED_MODERATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Severe bronchiectasis (5-7 points): highest 5-year mortality. Specialist follow-up recommended.",
    recommendationCode: "FACED_SEVERE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof FacedInputs> = {
  id: "faced",
  inputs: FacedInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 7 },
  specialty: "pulmonology",
  i18nKey: "faced",
  fieldsMetadata: {
    fev1Below50: { widget: "boolean", defaultValue: false },
    age70: { widget: "boolean", defaultValue: false },
    pseudomonas: { widget: "boolean", defaultValue: false },
    lobes3: { widget: "boolean", defaultValue: false },
    dyspnoea: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "24232697",
      citation:
        "Martínez-García MÁ, de Gracia J, Vendrell Relat M, et al. Multidimensional approach to non-cystic fibrosis bronchiectasis: the FACED score. Eur Respir J. 2014;43(5):1357-1367.",
    },
  ],
};
