import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Resting ankle-brachial index of one leg: higher ankle systolic pressure (dorsalis
// pedis or posterior tibial) divided by the higher brachial systolic pressure (Aboyans
// V et al., 2012, PMID 23159553). Current guideline: PMID 38743805.

export const AnkleBrachialIndexInputs = z.object({
  ankleSystolic: z.coerce.number().min(0).max(350),
  brachialSystolic: z.coerce.number().min(50).max(300),
});

export type AnkleBrachialIndexInput = z.infer<typeof AnkleBrachialIndexInputs>;

export function formula(inputs: AnkleBrachialIndexInput): number {
  return (
    Math.round((inputs.ankleSystolic / inputs.brachialSystolic) * 100) / 100
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 0.9) {
    return {
      tier: "high",
      recommendation:
        "ABI of 0.90 or less: consistent with peripheral artery disease in this leg.",
      recommendationCode: "ABI_ABNORMAL",
      evidenceGrade: "B",
    };
  }
  if (score <= 0.99) {
    return {
      tier: "moderate",
      recommendation:
        "ABI of 0.91 to 0.99: borderline. If symptoms suggest peripheral artery disease, consider an exercise ABI.",
      recommendationCode: "ABI_BORDERLINE",
      evidenceGrade: "B",
    };
  }
  if (score <= 1.4) {
    return {
      tier: "low",
      recommendation:
        "ABI of 1.00 to 1.40: normal at rest. If clinical suspicion persists, consider an exercise ABI.",
      recommendationCode: "ABI_NORMAL",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "moderate",
    recommendation:
      "ABI above 1.40: noncompressible arteries, so it does not exclude peripheral artery disease. Consider a toe-brachial index.",
    recommendationCode: "ABI_NONCOMPRESSIBLE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof AnkleBrachialIndexInputs> = {
  id: "ankle-brachial-index",
  inputs: AnkleBrachialIndexInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 7 },
  specialty: "cardiology",
  i18nKey: "ankleBrachialIndex",
  fieldsMetadata: {
    ankleSystolic: { widget: "number", min: 0, max: 350, defaultValue: 120 },
    brachialSystolic: { widget: "number", min: 50, max: 300, defaultValue: 120 },
  },
  references: [
    {
      pmid: "23159553",
      citation:
        "Aboyans V, Criqui MH, Abraham P, et al. Measurement and interpretation of the ankle-brachial index: a scientific statement from the American Heart Association. Circulation. 2012;126(24):2890-909.",
    },
    {
      pmid: "38743805",
      citation:
        "Gornik HL, Aronow HD, Goodney PP, et al. 2024 ACC/AHA/AACVPR/APMA/ABC/SCAI/SVM/SVN/SVS/SIR/VESS Guideline for the Management of Lower Extremity Peripheral Artery Disease: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines. Circulation. 2024;149(24):e1313-e1410.",
    },
  ],
};
