import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Canadian Cardiovascular Society grading of angina pectoris, classes I to IV
// (Campeau L, 1976, PMID 947585). The score is the class number.

export const CcsAnginaInputs = z.object({
  ccsClass: z.enum(["1", "2", "3", "4"]),
});

export type CcsAnginaInput = z.infer<typeof CcsAnginaInputs>;

export function formula(inputs: CcsAnginaInput): number {
  return (
    Number(inputs.ccsClass)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "CCS class I: ordinary activity does not cause angina.",
      recommendationCode: "CCS_I",
      evidenceGrade: "C",
    };
  }
  if (score <= 2) {
    return {
      tier: "moderate",
      recommendation:
        "CCS class II: slight limitation of ordinary activity.",
      recommendationCode: "CCS_II",
      evidenceGrade: "C",
    };
  }
  if (score <= 3) {
    return {
      tier: "high",
      recommendation:
        "CCS class III: marked limitation of ordinary activity. Review treatment. New-onset or rapidly worsening angina should be assessed as an acute coronary syndrome.",
      recommendationCode: "CCS_III",
      evidenceGrade: "C",
    };
  }
  return {
    tier: "high",
    recommendation:
      "CCS class IV: angina with any activity, possibly at rest. Angina at rest should be assessed urgently as a possible acute coronary syndrome.",
    recommendationCode: "CCS_IV",
    evidenceGrade: "C",
  };
}

export const calculator: CalcDefinition<typeof CcsAnginaInputs> = {
  id: "ccs-angina",
  inputs: CcsAnginaInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 1, max: 4 },
  specialty: "cardiology",
  i18nKey: "ccsAngina",
  fieldsMetadata: {
    ccsClass: {
      widget: "radio",
      layout: "cards",
      defaultValue: "1",
      options: [
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
  },
  references: [
    {
      pmid: "947585",
      citation:
        "Campeau L. Letter: Grading of angina pectoris. Circulation. 1976;54(3):522-3.",
    },
  ],
};
