import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Simplified PESI (Jimenez D et al., 2010, PMID 20696966). Heart failure and chronic
// lung disease count together as one item.

export const SpesiInputs = z.object({
  ageOver80: z.boolean(),
  cancer: z.boolean(),
  cardiopulmonaryDisease: z.boolean(),
  pulse110: z.boolean(),
  systolicBelow100: z.boolean(),
  saturationBelow90: z.boolean(),
});

export type SpesiInput = z.infer<typeof SpesiInputs>;

export function formula(inputs: SpesiInput): number {
  return (
    (inputs.ageOver80 ? 1 : 0) +
    (inputs.cancer ? 1 : 0) +
    (inputs.cardiopulmonaryDisease ? 1 : 0) +
    (inputs.pulse110 ? 1 : 0) +
    (inputs.systolicBelow100 ? 1 : 0) +
    (inputs.saturationBelow90 ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 0) {
    return {
      tier: "low",
      recommendation:
        "Low risk (0 points): 30-day mortality 1.0% in the derivation cohort. Consider early discharge or home treatment if otherwise suitable.",
      recommendationCode: "SPESI_LOW",
      evidenceGrade: "A",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk (>= 1 point): 30-day mortality 10.9% in the derivation cohort. Admit and assess right ventricular function and troponin.",
    recommendationCode: "SPESI_HIGH",
    evidenceGrade: "A",
  };
}

export const calculator: CalcDefinition<typeof SpesiInputs> = {
  id: "spesi",
  inputs: SpesiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 6 },
  specialty: "pulmonology",
  i18nKey: "spesi",
  fieldsMetadata: {
    ageOver80: { widget: "boolean", defaultValue: false },
    cancer: { widget: "boolean", defaultValue: false },
    cardiopulmonaryDisease: { widget: "boolean", defaultValue: false },
    pulse110: { widget: "boolean", defaultValue: false },
    systolicBelow100: { widget: "boolean", defaultValue: false },
    saturationBelow90: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "20696966",
      citation:
        "Jiménez D, Aujesky D, Moores L, et al. Simplification of the pulmonary embolism severity index for prognostication in patients with acute symptomatic pulmonary embolism. Arch Intern Med. 2010;170(15):1383-9.",
    },
  ],
};
