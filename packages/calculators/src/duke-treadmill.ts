import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Duke treadmill score (Mark DB et al., 1991, PMID 1875969).
// Exercise minutes - 5 x maximal ST deviation (mm) - 4 x angina index.
// Low risk >= +5, high risk < -10.

export const DukeTreadmillInputs = z.object({
  exerciseMinutes: z.coerce.number().min(0).max(30),
  stDeviation: z.coerce.number().min(0).max(10),
  angina: z.enum(["0", "1", "2"]),
});

export type DukeTreadmillInput = z.infer<typeof DukeTreadmillInputs>;

export function formula(inputs: DukeTreadmillInput): number {
  return (
    inputs.exerciseMinutes - 5 * inputs.stDeviation - 4 * Number(inputs.angina)
  );
}

const RESULTS = {
  DUKE_TREADMILL_LOW: {
    tier: "low",
    recommendation:
      "Low risk (score >= +5). Four-year survival was 99% in the original outpatient cohort.",
    recommendationCode: "DUKE_TREADMILL_LOW",
    evidenceGrade: "B",
  },
  DUKE_TREADMILL_MODERATE: {
    tier: "moderate",
    recommendation:
      "Intermediate risk (score from -10 to below +5). Consider further testing according to the clinical picture.",
    recommendationCode: "DUKE_TREADMILL_MODERATE",
    evidenceGrade: "B",
  },
  DUKE_TREADMILL_HIGH: {
    tier: "high",
    recommendation:
      "High risk (score < -10). Four-year survival was 79% in the original cohort; consider referral for coronary angiography.",
    recommendationCode: "DUKE_TREADMILL_HIGH",
    evidenceGrade: "B",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: DukeTreadmillInput): InterpretResult {
  void inputs;
  if (score >= 5) return RESULTS.DUKE_TREADMILL_LOW;
  if (score < -10) return RESULTS.DUKE_TREADMILL_HIGH;
  return RESULTS.DUKE_TREADMILL_MODERATE;
}

export const calculator: CalcDefinition<typeof DukeTreadmillInputs> = {
  id: "duke-treadmill",
  inputs: DukeTreadmillInputs,
  formula,
  interpret,
  scoreRange: { min: -58, max: 30 },
  specialty: "cardiology",
  i18nKey: "dukeTreadmill",
  fieldsMetadata: {
    exerciseMinutes: { widget: "number", min: 0, max: 30, step: 0.5, defaultValue: 9 },
    stDeviation: { widget: "number", min: 0, max: 10, step: 0.5, defaultValue: 0 },
    angina: {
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
      pmid: "1875969",
      citation:
        "Mark DB, Shaw L, Harrell FE Jr, et al. Prognostic value of a treadmill exercise score in outpatients with suspected coronary artery disease. N Engl J Med. 1991;325(12):849-853.",
    },
  ],
};
