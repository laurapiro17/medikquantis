import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// BODE index for COPD (Celli BR et al., 2004, PMID 14999112). Tiers follow the
// quartiles 0-2, 3-4, 5-6 and 7-10.

export const BodeInputs = z.object({
  bmi: z.enum(["0", "1"]),
  fev1: z.enum(["0", "1", "2", "3"]),
  dyspnoea: z.enum(["0", "1", "2", "3"]),
  walkDistance: z.enum(["0", "1", "2", "3"]),
});

export type BodeInput = z.infer<typeof BodeInputs>;

export function formula(inputs: BodeInput): number {
  return (
    Number(inputs.bmi) +
    Number(inputs.fev1) +
    Number(inputs.dyspnoea) +
    Number(inputs.walkDistance)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 2) {
    return {
      tier: "low",
      recommendation:
        "BODE 0-2 (first quartile): lowest risk of death. Continue treatment, activity and smoking cessation.",
      recommendationCode: "BODE_Q1",
      evidenceGrade: "A",
    };
  }
  if (score <= 4) {
    return {
      tier: "moderate",
      recommendation:
        "BODE 3-4 (second quartile): intermediate risk. Optimise treatment and offer pulmonary rehabilitation.",
      recommendationCode: "BODE_Q2",
      evidenceGrade: "A",
    };
  }
  if (score <= 6) {
    return {
      tier: "high",
      recommendation:
        "BODE 5-6 (third quartile): high risk. Specialist review and pulmonary rehabilitation.",
      recommendationCode: "BODE_Q3",
      evidenceGrade: "A",
    };
  }
  return {
    tier: "high",
    recommendation:
      "BODE 7-10 (fourth quartile): highest risk of death. Specialist review, including assessment for lung transplantation if suitable.",
    recommendationCode: "BODE_Q4",
    evidenceGrade: "A",
  };
}

export const calculator: CalcDefinition<typeof BodeInputs> = {
  id: "bode",
  inputs: BodeInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 10 },
  specialty: "pulmonology",
  i18nKey: "bode",
  fieldsMetadata: {
    bmi: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
      ],
    },
    fev1: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
      ],
    },
    dyspnoea: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
      ],
    },
    walkDistance: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
      ],
    },
  },
  references: [
    {
      pmid: "14999112",
      citation:
        "Celli BR, Cote CG, Marin JM, et al. The body-mass index, airflow obstruction, dyspnea, and exercise capacity index in chronic obstructive pulmonary disease. N Engl J Med. 2004;350(10):1005-1012.",
    },
  ],
};
