import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Follicular Lymphoma International Prognostic Index (Solal-Celigny P et al.,
// 2004, PMID 15126323). One point per adverse factor at diagnosis.

export const FlipiInputs = z.object({
  ageOver60: z.boolean(),
  stageIIIorIV: z.boolean(),
  haemoglobinLow: z.boolean(),
  nodalAreasOver4: z.boolean(),
  ldhElevated: z.boolean(),
});

export type FlipiInput = z.infer<typeof FlipiInputs>;

export function formula(inputs: FlipiInput): number {
  return (
    (inputs.ageOver60 ? 1 : 0) +
    (inputs.stageIIIorIV ? 1 : 0) +
    (inputs.haemoglobinLow ? 1 : 0) +
    (inputs.nodalAreasOver4 ? 1 : 0) +
    (inputs.ldhElevated ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Low risk (0-1 adverse factors). Prognostic group only: the decision to treat depends on symptoms and tumour burden.",
      recommendationCode: "FLIPI_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 2) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (2 adverse factors; hazard ratio 2.3 versus low risk in the original study). Interpret with symptoms and tumour burden.",
      recommendationCode: "FLIPI_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk (3 or more adverse factors; hazard ratio 4.3 versus low risk in the original study). Does not by itself indicate treatment in an asymptomatic patient.",
    recommendationCode: "FLIPI_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof FlipiInputs> = {
  id: "flipi",
  inputs: FlipiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 5 },
  specialty: "hematology",
  i18nKey: "flipi",
  fieldsMetadata: {
    ageOver60: { widget: "boolean", defaultValue: false },
    stageIIIorIV: { widget: "boolean", defaultValue: false },
    haemoglobinLow: { widget: "boolean", defaultValue: false },
    nodalAreasOver4: { widget: "boolean", defaultValue: false },
    ldhElevated: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "15126323",
      citation:
        "Solal-Céligny P, Roy P, Colombat P, et al. Follicular lymphoma international prognostic index. Blood. 2004;104(5):1258-1265.",
    },
  ],
};
