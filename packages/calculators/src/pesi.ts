import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Pulmonary Embolism Severity Index (PESI, Aujesky D et al., 2005, PMID 16020800).

export const PesiInputs = z.object({
  age: z.coerce.number().min(18).max(120),
  male: z.boolean(),
  cancer: z.boolean(),
  heartFailure: z.boolean(),
  chronicLungDisease: z.boolean(),
  pulse110: z.boolean(),
  systolicBelow100: z.boolean(),
  respiratoryRate30: z.boolean(),
  temperatureBelow36: z.boolean(),
  alteredMentalStatus: z.boolean(),
  saturationBelow90: z.boolean(),
});

export type PesiInput = z.infer<typeof PesiInputs>;

const POINTS = {
  male: 10, cancer: 30, heartFailure: 10, chronicLungDisease: 10, pulse110: 20,
  systolicBelow100: 30, respiratoryRate30: 20, temperatureBelow36: 20,
  alteredMentalStatus: 60, saturationBelow90: 20,
} as const;

export function formula(inputs: PesiInput): number {
  let score = inputs.age;
  for (const key of Object.keys(POINTS) as (keyof typeof POINTS)[]) {
    if (inputs[key]) score += POINTS[key];
  }
  return score;
}

export function interpret(score: number): InterpretResult {
  if (score <= 65) {
    return {
      tier: "low",
      recommendation:
        "Class I (<= 65): very low risk, 30-day mortality 0-1.6%. Consider early discharge or home treatment if otherwise suitable.",
      recommendationCode: "PESI_CLASS_I",
      evidenceGrade: "A",
    };
  }
  if (score <= 85) {
    return {
      tier: "low",
      recommendation:
        "Class II (66-85): low risk, 30-day mortality 1.7-3.5%. Consider early discharge or home treatment if otherwise suitable.",
      recommendationCode: "PESI_CLASS_II",
      evidenceGrade: "A",
    };
  }
  if (score <= 105) {
    return {
      tier: "moderate",
      recommendation:
        "Class III (86-105): 30-day mortality 3.2-7.1%. Admit and assess right ventricular function and troponin.",
      recommendationCode: "PESI_CLASS_III",
      evidenceGrade: "A",
    };
  }
  if (score <= 125) {
    return {
      tier: "high",
      recommendation:
        "Class IV (106-125): 30-day mortality 4.0-11.4%. Admit and assess right ventricular function and troponin.",
      recommendationCode: "PESI_CLASS_IV",
      evidenceGrade: "A",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Class V (> 125): 30-day mortality 10.0-24.5%. Admit with close monitoring.",
    recommendationCode: "PESI_CLASS_V",
    evidenceGrade: "A",
  };
}

export const calculator: CalcDefinition<typeof PesiInputs> = {
  id: "pesi",
  inputs: PesiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 18, max: 350 },
  specialty: "pulmonology",
  i18nKey: "pesi",
  fieldsMetadata: {
    age: { widget: "number", min: 18, max: 120, defaultValue: 50 },
    male: { widget: "boolean", defaultValue: false },
    cancer: { widget: "boolean", defaultValue: false },
    heartFailure: { widget: "boolean", defaultValue: false },
    chronicLungDisease: { widget: "boolean", defaultValue: false },
    pulse110: { widget: "boolean", defaultValue: false },
    systolicBelow100: { widget: "boolean", defaultValue: false },
    respiratoryRate30: { widget: "boolean", defaultValue: false },
    temperatureBelow36: { widget: "boolean", defaultValue: false },
    alteredMentalStatus: { widget: "boolean", defaultValue: false },
    saturationBelow90: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "16020800",
      citation:
        "Aujesky D, Obrosky DS, Stone RA, et al. Derivation and validation of a prognostic model for pulmonary embolism. Am J Respir Crit Care Med. 2005;172(8):1041-6.",
    },
  ],
};
