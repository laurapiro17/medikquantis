import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// CAGE questionnaire for alcohol problems (Ewing JA, 1984, PMID 6471323).
// Four yes/no questions, 1 point each; the conventional cut-off is >= 2.

export const CageInputs = z.object({
  cutDown: z.boolean(),
  annoyed: z.boolean(),
  guilty: z.boolean(),
  eyeOpener: z.boolean(),
});

export type CageInput = z.infer<typeof CageInputs>;

export function formula(inputs: CageInput): number {
  return (
    (inputs.cutDown ? 1 : 0) +
    (inputs.annoyed ? 1 : 0) +
    (inputs.guilty ? 1 : 0) +
    (inputs.eyeOpener ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Negative screen (CAGE 0-1). It does not rule out hazardous drinking; ask about quantity and frequency.",
      recommendationCode: "CAGE_NEGATIVE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Positive screen (CAGE >= 2): a possible alcohol problem. Complete the assessment; the CAGE alone is not diagnostic.",
    recommendationCode: "CAGE_POSITIVE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof CageInputs> = {
  id: "cage",
  inputs: CageInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 4 },
  specialty: "psychiatry",
  i18nKey: "cage",
  fieldsMetadata: {
    cutDown: { widget: "boolean", defaultValue: false },
    annoyed: { widget: "boolean", defaultValue: false },
    guilty: { widget: "boolean", defaultValue: false },
    eyeOpener: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "6471323",
      citation:
        "Ewing JA. Detecting alcoholism. The CAGE questionnaire. JAMA. 1984;252(14):1905-1907.",
    },
  ],
};
