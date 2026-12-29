import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Killip classification of heart failure in acute myocardial infarction
// (Killip T, Kimball JT, 1967, PMID 6059183). The score is the class, 1 to 4.

export const KillipInputs = z.object({
  killipClass: z.enum(["1", "2", "3", "4"]),
});

export type KillipInput = z.infer<typeof KillipInputs>;

export function formula(inputs: KillipInput): number {
  return (
    Number(inputs.killipClass)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Killip class I: no clinical signs of heart failure.",
      recommendationCode: "KILLIP_I",
      evidenceGrade: "B",
    };
  }
  if (score <= 2) {
    return {
      tier: "moderate",
      recommendation:
        "Killip class II: mild to moderate heart failure. Monitor closely and treat congestion.",
      recommendationCode: "KILLIP_II",
      evidenceGrade: "B",
    };
  }
  if (score <= 3) {
    return {
      tier: "high",
      recommendation:
        "Killip class III: acute pulmonary oedema. Needs urgent treatment in a monitored unit.",
      recommendationCode: "KILLIP_III",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Killip class IV: cardiogenic shock. Needs immediate intensive care and urgent revascularisation assessment.",
    recommendationCode: "KILLIP_IV",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof KillipInputs> = {
  id: "killip",
  inputs: KillipInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 1, max: 4 },
  specialty: "cardiology",
  i18nKey: "killip",
  fieldsMetadata: {
    killipClass: {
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
      pmid: "6059183",
      citation:
        "Killip T 3rd, Kimball JT. Treatment of myocardial infarction in a coronary care unit. A two year experience with 250 patients. Am J Cardiol. 1967;20(4):457-64.",
    },
  ],
};
