import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// GOLD ABE groups for initial COPD treatment. GOLD 2026 (PMID 43180399) puts any
// patient with at least 1 moderate or severe exacerbation in group E. The 2023 report
// (PMID 36856433) required 2 moderate ones or 1 hospitalisation, so a single moderate
// exacerbation has its own message. Score: 0 = A, 1 = B, 2 = E.

export const GoldAbeInputs = z.object({
  symptoms: z.enum(["few", "many"]),
  exacerbations: z.enum(["none", "oneModerate", "twoOrAdmission"]),
});

export type GoldAbeInput = z.infer<typeof GoldAbeInputs>;

export function formula(inputs: GoldAbeInput): number {
  if (inputs.exacerbations !== "none") return 2;
  return inputs.symptoms === "many" ? 1 : 0;
}

const RESULTS = {
  GOLD_A: {
    tier: "low",
    recommendation:
      "Group A: few symptoms and no exacerbations. Initial treatment: a bronchodilator.",
    recommendationCode: "GOLD_A",
    evidenceGrade: "B",
  },
  GOLD_B: {
    tier: "moderate",
    recommendation:
      "Group B: more symptoms and no exacerbations. Initial treatment: LABA + LAMA.",
    recommendationCode: "GOLD_B",
    evidenceGrade: "B",
  },
  GOLD_E_ONE_MODERATE: {
    tier: "high",
    recommendation:
      "Group E by GOLD 2026, because of a single moderate exacerbation. In the 2023 report this patient was in group A or B. Initial treatment: LABA + LAMA; consider adding an inhaled corticosteroid if blood eosinophils are 300/µL or more.",
    recommendationCode: "GOLD_E_ONE_MODERATE",
    evidenceGrade: "B",
  },
  GOLD_E: {
    tier: "high",
    recommendation:
      "Group E: exacerbations, whatever the symptoms. Initial treatment: LABA + LAMA; consider adding an inhaled corticosteroid if blood eosinophils are 300/µL or more.",
    recommendationCode: "GOLD_E",
    evidenceGrade: "B",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: GoldAbeInput): InterpretResult {
  if (score === 2) {
    return inputs.exacerbations === "oneModerate"
      ? RESULTS.GOLD_E_ONE_MODERATE
      : RESULTS.GOLD_E;
  }
  return score === 1 ? RESULTS.GOLD_B : RESULTS.GOLD_A;
}

export const calculator: CalcDefinition<typeof GoldAbeInputs> = {
  id: "gold-abe",
  inputs: GoldAbeInputs,
  formula,
  interpret: interpret,
  scoreRange: { min: 0, max: 2 },
  specialty: "pulmonology",
  i18nKey: "goldAbe",
  fieldsMetadata: {
    symptoms: {
      widget: "radio",
      layout: "cards",
      defaultValue: "few",
      options: [
        { value: "few" },
        { value: "many" },
      ],
    },
    exacerbations: {
      widget: "radio",
      layout: "cards",
      defaultValue: "none",
      options: [
        { value: "none" },
        { value: "oneModerate" },
        { value: "twoOrAdmission" },
      ],
    },
  },
  references: [
    {
      pmid: "43180399",
      citation:
        "Agustí A, Vila M, Sisó-Almirall A, et al. Key recommendations for primary care from the 2026 GOLD COPD update. NPJ Prim Care Respir Med. 2026;36(1):doi: 10.1038/s41533-026-00544-z.",
    },
    {
      pmid: "36856433",
      citation:
        "Agustí A, Celli BR, Criner GJ, et al. Global Initiative for Chronic Obstructive Lung Disease 2023 Report: GOLD Executive Summary. Am J Respir Crit Care Med. 2023;207(7):819-837.",
    },
  ],
};
