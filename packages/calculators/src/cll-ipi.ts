import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// CLL-IPI: international prognostic index for chronic lymphocytic leukaemia
// (International CLL-IPI working group, 2016, PMID 27185642). TP53 status 4 points,
// unmutated IGHV 2, beta-2 microglobulin 2, clinical stage 1, age 1.

export const CllIpiInputs = z.object({
  tp53: z.boolean(),
  ighvUnmutated: z.boolean(),
  beta2Over35: z.boolean(),
  advancedStage: z.boolean(),
  ageOver65: z.boolean(),
});

export type CllIpiInput = z.infer<typeof CllIpiInputs>;

export function formula(inputs: CllIpiInput): number {
  return (
    (inputs.tp53 ? 4 : 0) +
    (inputs.ighvUnmutated ? 2 : 0) +
    (inputs.beta2Over35 ? 2 : 0) +
    (inputs.advancedStage ? 1 : 0) +
    (inputs.ageOver65 ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Low risk (0-1 points). Five-year overall survival was 93.2% in the original cohort, which predates current targeted therapies.",
      recommendationCode: "CLLIPI_LOW",
      evidenceGrade: "A",
    };
  }
  if (score <= 3) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (2-3 points). Five-year overall survival was 79.3% in the original cohort, which predates current targeted therapies.",
      recommendationCode: "CLLIPI_INTERMEDIATE",
      evidenceGrade: "A",
    };
  }
  if (score <= 6) {
    return {
      tier: "high",
      recommendation:
        "High risk (4-6 points). Five-year overall survival was 63.3% in the original cohort, which predates current targeted therapies.",
      recommendationCode: "CLLIPI_HIGH",
      evidenceGrade: "A",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Very high risk (7-10 points). Five-year overall survival was 23.3% in the original cohort, which predates current targeted therapies.",
    recommendationCode: "CLLIPI_VERY_HIGH",
    evidenceGrade: "A",
  };
}

export const calculator: CalcDefinition<typeof CllIpiInputs> = {
  id: "cll-ipi",
  inputs: CllIpiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 10 },
  specialty: "hematology",
  i18nKey: "cllIpi",
  fieldsMetadata: {
    tp53: { widget: "boolean", defaultValue: false },
    ighvUnmutated: { widget: "boolean", defaultValue: false },
    beta2Over35: { widget: "boolean", defaultValue: false },
    advancedStage: { widget: "boolean", defaultValue: false },
    ageOver65: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "27185642",
      citation:
        "International CLL-IPI working group. An international prognostic index for patients with chronic lymphocytic leukaemia (CLL-IPI): a meta-analysis of individual patient data. Lancet Oncol. 2016;17(6):779-790.",
    },
  ],
};
