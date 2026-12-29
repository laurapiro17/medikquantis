import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// TRI-SCORE: in-hospital mortality after isolated tricuspid valve surgery
// (Dreyfus J et al., 2022, PMID 34586392). Points from Table 2; risk bands from
// the paper's clinical implications (<= 3 low, 4-5 intermediate, >= 6 high).

export const TriScoreInputs = z.object({
  age70: z.boolean(),
  nyha34: z.boolean(),
  rightHeartFailure: z.boolean(),
  furosemide125: z.boolean(),
  gfrBelow30: z.boolean(),
  bilirubinHigh: z.boolean(),
  lvefBelow60: z.boolean(),
  rvDysfunction: z.boolean(),
});

export type TriScoreInput = z.infer<typeof TriScoreInputs>;

export function formula(inputs: TriScoreInput): number {
  return (
    (inputs.age70 ? 1 : 0) +
    (inputs.nyha34 ? 1 : 0) +
    (inputs.rightHeartFailure ? 2 : 0) +
    (inputs.furosemide125 ? 2 : 0) +
    (inputs.gfrBelow30 ? 2 : 0) +
    (inputs.bilirubinHigh ? 2 : 0) +
    (inputs.lvefBelow60 ? 1 : 0) +
    (inputs.rvDysfunction ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 3) {
    return {
      tier: "low",
      recommendation:
        "Low surgical risk (score 0-3). Predicted in-hospital mortality 1-5%.",
      recommendationCode: "TRISCORE_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 5) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate surgical risk (score 4-5). Predicted in-hospital mortality 8-14%.",
      recommendationCode: "TRISCORE_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High surgical risk (score >= 6). Predicted in-hospital mortality 22% or higher.",
    recommendationCode: "TRISCORE_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof TriScoreInputs> = {
  id: "tri-score",
  inputs: TriScoreInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 12 },
  specialty: "cardiology",
  i18nKey: "triScore",
  fieldsMetadata: {
    age70: { widget: "boolean", defaultValue: false },
    nyha34: { widget: "boolean", defaultValue: false },
    rightHeartFailure: { widget: "boolean", defaultValue: false },
    furosemide125: { widget: "boolean", defaultValue: false },
    gfrBelow30: { widget: "boolean", defaultValue: false },
    bilirubinHigh: { widget: "boolean", defaultValue: false },
    lvefBelow60: { widget: "boolean", defaultValue: false },
    rvDysfunction: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "34586392",
      citation:
        "Dreyfus J, Audureau E, Bohbot Y, et al. TRI-SCORE: a new risk score for in-hospital mortality prediction after isolated tricuspid valve surgery. Eur Heart J. 2022;43(7):654-662.",
    },
  ],
};
