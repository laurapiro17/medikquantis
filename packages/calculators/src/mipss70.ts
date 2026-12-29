import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// MIPSS70 for primary myelofibrosis in transplantation-age patients, up to 70 years
// (Guglielmelli P et al., 2018, PMID 29226763). Version without cytogenetics.
// High-molecular-risk genes: ASXL1, EZH2, SRSF2, IDH1/2.

export const Mipss70Inputs = z.object({
  hemoglobinLow: z.boolean(),
  leukocytesHigh: z.boolean(),
  plateletsLow: z.boolean(),
  blastsHigh: z.boolean(),
  fibrosisHigh: z.boolean(),
  constitutionalSymptoms: z.boolean(),
  noCalrType1: z.boolean(),
  highRiskMutations: z.enum(["0", "1", "2"]),
});

export type Mipss70Input = z.infer<typeof Mipss70Inputs>;

export function formula(inputs: Mipss70Input): number {
  return (
    (inputs.hemoglobinLow ? 1 : 0) +
    (inputs.leukocytesHigh ? 2 : 0) +
    (inputs.plateletsLow ? 2 : 0) +
    (inputs.blastsHigh ? 1 : 0) +
    (inputs.fibrosisHigh ? 1 : 0) +
    (inputs.constitutionalSymptoms ? 1 : 0) +
    (inputs.noCalrType1 ? 1 : 0) +
    Number(inputs.highRiskMutations)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Low risk (0-1 points). In the original cohort 5-year survival was 95% and median survival 27.7 years. If the karyotype is known, use MIPSS70+ version 2.0.",
      recommendationCode: "MIPSS70_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 4) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (2-4 points). In the original cohort 5-year survival was 70% and median survival 7.1 years. If the karyotype is known, use MIPSS70+ version 2.0.",
      recommendationCode: "MIPSS70_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk (≥ 5 points). In the original cohort 5-year survival was 29% and median survival 2.3 years. If the karyotype is known, use MIPSS70+ version 2.0.",
    recommendationCode: "MIPSS70_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof Mipss70Inputs> = {
  id: "mipss70",
  inputs: Mipss70Inputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 11 },
  specialty: "hematology",
  i18nKey: "mipss70",
  fieldsMetadata: {
    hemoglobinLow: { widget: "boolean", defaultValue: false },
    leukocytesHigh: { widget: "boolean", defaultValue: false },
    plateletsLow: { widget: "boolean", defaultValue: false },
    blastsHigh: { widget: "boolean", defaultValue: false },
    fibrosisHigh: { widget: "boolean", defaultValue: false },
    constitutionalSymptoms: { widget: "boolean", defaultValue: false },
    noCalrType1: { widget: "boolean", defaultValue: false },
    highRiskMutations: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
  },
  references: [
    {
      pmid: "29226763",
      citation:
        "Guglielmelli P, Lasho TL, Rotunno G, et al. MIPSS70: Mutation-Enhanced International Prognostic Score System for Transplantation-Age Patients With Primary Myelofibrosis. J Clin Oncol. 2018;36(4):310-318.",
    },
  ],
};
