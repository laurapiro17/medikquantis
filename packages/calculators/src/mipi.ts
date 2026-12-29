import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Mantle Cell Lymphoma International Prognostic Index (Hoster E et al., 2008,
// PMID 17962512). Continuous index; leukocytes enter the equation per microlitre.

export const MipiInputs = z.object({
  age: z.coerce.number().min(18).max(110),
  ldhRatio: z.coerce.number().min(0.1).max(10),
  leukocytes: z.coerce.number().min(0.1).max(1000),
  ecogOver1: z.boolean(),
});

export type MipiInput = z.infer<typeof MipiInputs>;

export function formula(inputs: MipiInput): number {
  const index =
    0.03535 * inputs.age +
    (inputs.ecogOver1 ? 0.6978 : 0) +
    1.367 * Math.log10(inputs.ldhRatio) +
    0.9393 * Math.log10(inputs.leukocytes * 1000);
  return Math.round(index * 10000) / 10000;
}

export function interpret(score: number): InterpretResult {
  if (score <= 5.6999) {
    return {
      tier: "low",
      recommendation:
        "Low risk (MIPI below 5.7). Median overall survival was not reached in the original cohort of advanced-stage patients.",
      recommendationCode: "MIPI_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 6.1999) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (MIPI 5.7 to below 6.2). Median overall survival was 51 months in the original cohort, which predates current therapies.",
      recommendationCode: "MIPI_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk (MIPI 6.2 or above). Median overall survival was 29 months in the original cohort, which predates current therapies. Discuss options with a lymphoma team.",
    recommendationCode: "MIPI_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof MipiInputs> = {
  id: "mipi",
  inputs: MipiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 12 },
  specialty: "hematology",
  i18nKey: "mipi",
  fieldsMetadata: {
    age: { widget: "number", min: 18, max: 110, defaultValue: 60 },
    ldhRatio: { widget: "number", min: 0.1, max: 10, step: 0.01, defaultValue: 1 },
    leukocytes: { widget: "number", min: 0.1, max: 1000, step: 0.1, defaultValue: 8 },
    ecogOver1: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "17962512",
      citation:
        "Hoster E, Dreyling M, Klapper W, et al. A new prognostic index (MIPI) for patients with advanced-stage mantle cell lymphoma. Blood. 2008;111(2):558-565.",
    },
  ],
};
