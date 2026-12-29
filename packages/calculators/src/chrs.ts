import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Clonal hematopoiesis risk score, CHRS (Weeks LD et al., 2023, PMID 37483562).
// The mutation profile adds the three genotype rows of the original table: single DNMT3A
// (0.5, otherwise 1), high-risk mutation (2.5, otherwise 1) and number of mutations
// (2 if two or more, otherwise 1).

export const ChrsInputs = z.object({
  mutationProfile: z.enum(["dnmt3a", "single-other", "single-high", "multiple", "multiple-high"]),
  vafHigh: z.boolean(),
  rdwHigh: z.boolean(),
  mcvHigh: z.boolean(),
  cytopenia: z.boolean(),
  age65: z.boolean(),
});

export type ChrsInput = z.infer<typeof ChrsInputs>;

const MUTATION_PROFILE_POINTS = {
  dnmt3a: 2.5,
  "single-other": 3,
  "single-high": 4.5,
  multiple: 4,
  "multiple-high": 5.5,
} as const;

export function formula(inputs: ChrsInput): number {
  return (
    MUTATION_PROFILE_POINTS[inputs.mutationProfile] +
    (inputs.vafHigh ? 2 : 1) +
    (inputs.rdwHigh ? 2.5 : 1) +
    (inputs.mcvHigh ? 2.5 : 1) +
    (inputs.cytopenia ? 1.5 : 1) +
    (inputs.age65 ? 1.5 : 1)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 9.5) {
    return {
      tier: "low",
      recommendation:
        "Low risk (≤ 9.5 points). Ten-year incidence of myeloid neoplasm was 0.67% in the derivation cohort. U2AF1 mutations could not be assessed in that cohort.",
      recommendationCode: "CHRS_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 12) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (10-12 points). Ten-year incidence of myeloid neoplasm was 7.8% in the derivation cohort. U2AF1 mutations could not be assessed in that cohort.",
      recommendationCode: "CHRS_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk (≥ 12.5 points). Ten-year incidence of myeloid neoplasm was 52.2% in the derivation cohort. U2AF1 mutations could not be assessed in that cohort.",
    recommendationCode: "CHRS_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof ChrsInputs> = {
  id: "chrs",
  inputs: ChrsInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 7.5, max: 15.5 },
  specialty: "hematology",
  i18nKey: "chrs",
  fieldsMetadata: {
    mutationProfile: {
      widget: "radio",
      layout: "cards",
      defaultValue: "dnmt3a",
      options: [
        { value: "dnmt3a" },
        { value: "single-other" },
        { value: "single-high" },
        { value: "multiple" },
        { value: "multiple-high" },
      ],
    },
    vafHigh: { widget: "boolean", defaultValue: false },
    rdwHigh: { widget: "boolean", defaultValue: false },
    mcvHigh: { widget: "boolean", defaultValue: false },
    cytopenia: { widget: "boolean", defaultValue: false },
    age65: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "37483562",
      citation:
        "Weeks LD, Niroula A, Neuberg D, et al. Prediction of risk for myeloid malignancy in clonal hematopoiesis. NEJM Evid. 2023;2(5):doi: 10.1056/evidoa2200310.",
    },
  ],
};
