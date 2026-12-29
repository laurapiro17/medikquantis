import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Bronchiectasis Severity Index (BSI, Chalmers JD et al., 2014, PMID 24328736).
// Colonisation is one choice: Pseudomonas (3) or other organisms (1), not both.

export const BsiInputs = z.object({
  age: z.enum(["0", "2", "4", "6"]),
  bmiBelow185: z.boolean(),
  fev1: z.enum(["0", "1", "2", "3"]),
  hospitalAdmission: z.boolean(),
  exacerbations3: z.boolean(),
  dyspnoea: z.enum(["0", "2", "3"]),
  colonisation: z.enum(["0", "1", "3"]),
  extensive: z.boolean(),
});

export type BsiInput = z.infer<typeof BsiInputs>;

export function formula(inputs: BsiInput): number {
  return (
    Number(inputs.age) +
    (inputs.bmiBelow185 ? 2 : 0) +
    Number(inputs.fev1) +
    (inputs.hospitalAdmission ? 5 : 0) +
    (inputs.exacerbations3 ? 2 : 0) +
    Number(inputs.dyspnoea) +
    Number(inputs.colonisation) +
    (inputs.extensive ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 4) {
    return {
      tier: "low",
      recommendation:
        "Mild bronchiectasis (0-4 points). Airway clearance and routine follow-up.",
      recommendationCode: "BSI_MILD",
      evidenceGrade: "B",
    };
  }
  if (score <= 8) {
    return {
      tier: "moderate",
      recommendation:
        "Moderate bronchiectasis (5-8 points). Review airway clearance, microbiology and exacerbations.",
      recommendationCode: "BSI_MODERATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Severe bronchiectasis (>= 9 points). Specialist follow-up is recommended.",
    recommendationCode: "BSI_SEVERE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof BsiInputs> = {
  id: "bsi",
  inputs: BsiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 25 },
  specialty: "pulmonology",
  i18nKey: "bsi",
  fieldsMetadata: {
    age: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "2" },
        { value: "4" },
        { value: "6" },
      ],
    },
    bmiBelow185: { widget: "boolean", defaultValue: false },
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
    hospitalAdmission: { widget: "boolean", defaultValue: false },
    exacerbations3: { widget: "boolean", defaultValue: false },
    dyspnoea: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "2" },
        { value: "3" },
      ],
    },
    colonisation: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "3" },
      ],
    },
    extensive: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "24328736",
      citation:
        "Chalmers JD, Goeminne P, Aliberti S, et al. The bronchiectasis severity index. An international derivation and validation study. Am J Respir Crit Care Med. 2014;189(5):576-585.",
    },
  ],
};
