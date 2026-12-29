import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Hamilton rating scale for depression, 17 items, 0-52 (Hamilton M, 1960,
// PMID 14399272). Clinician-rated: nine items 0-4 and eight items 0-2.
// Option texts follow the anchored version reproduced in PMC7781553 (CC BY); hypochondriasis 4 per PMC13125137.
// Hamilton set no cut-offs; the bands are the commonly used 0-7, 8-13, 14-18, 19-22, 23+.

export const HamiltonDepressionInputs = z.object({
  depressedMood: z.enum(["0", "1", "2", "3", "4"]),
  guilt: z.enum(["0", "1", "2", "3", "4"]),
  suicide: z.enum(["0", "1", "2", "3", "4"]),
  insomniaEarly: z.enum(["0", "1", "2"]),
  insomniaMiddle: z.enum(["0", "1", "2"]),
  insomniaLate: z.enum(["0", "1", "2"]),
  work: z.enum(["0", "1", "2", "3", "4"]),
  retardation: z.enum(["0", "1", "2", "3", "4"]),
  agitation: z.enum(["0", "1", "2", "3", "4"]),
  anxietyPsychic: z.enum(["0", "1", "2", "3", "4"]),
  anxietySomatic: z.enum(["0", "1", "2", "3", "4"]),
  somaticGastrointestinal: z.enum(["0", "1", "2"]),
  somaticGeneral: z.enum(["0", "1", "2"]),
  genital: z.enum(["0", "1", "2"]),
  hypochondriasis: z.enum(["0", "1", "2", "3", "4"]),
  weightLoss: z.enum(["0", "1", "2"]),
  insight: z.enum(["0", "1", "2"]),
});

export type HamiltonDepressionInput = z.infer<typeof HamiltonDepressionInputs>;

export function formula(inputs: HamiltonDepressionInput): number {
  return (
    Number(inputs.depressedMood) +
    Number(inputs.guilt) +
    Number(inputs.suicide) +
    Number(inputs.insomniaEarly) +
    Number(inputs.insomniaMiddle) +
    Number(inputs.insomniaLate) +
    Number(inputs.work) +
    Number(inputs.retardation) +
    Number(inputs.agitation) +
    Number(inputs.anxietyPsychic) +
    Number(inputs.anxietySomatic) +
    Number(inputs.somaticGastrointestinal) +
    Number(inputs.somaticGeneral) +
    Number(inputs.genital) +
    Number(inputs.hypochondriasis) +
    Number(inputs.weightLoss) +
    Number(inputs.insight)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 7) {
    return {
      tier: "low",
      recommendation:
        "HAM-D 0-7: no depression or remission. Hamilton did not define cut-offs, and published bands vary. Assess suicide risk whatever the total; the scale does not establish the diagnosis.",
      recommendationCode: "HAMD_NORMAL",
      evidenceGrade: "C",
    };
  }
  if (score <= 13) {
    return {
      tier: "moderate",
      recommendation:
        "HAM-D 8-13: mild depression. Hamilton did not define cut-offs, and published bands vary. Assess suicide risk whatever the total; the scale does not establish the diagnosis.",
      recommendationCode: "HAMD_MILD",
      evidenceGrade: "C",
    };
  }
  if (score <= 18) {
    return {
      tier: "moderate",
      recommendation:
        "HAM-D 14-18: moderate depression. Hamilton did not define cut-offs, and published bands vary. Assess suicide risk whatever the total; the scale does not establish the diagnosis.",
      recommendationCode: "HAMD_MODERATE",
      evidenceGrade: "C",
    };
  }
  if (score <= 22) {
    return {
      tier: "high",
      recommendation:
        "HAM-D 19-22: severe depression. Hamilton did not define cut-offs, and published bands vary. Assess suicide risk whatever the total; the scale does not establish the diagnosis.",
      recommendationCode: "HAMD_SEVERE",
      evidenceGrade: "C",
    };
  }
  return {
    tier: "high",
    recommendation:
      "HAM-D 23 or more: very severe depression. Hamilton did not define cut-offs, and published bands vary. Assess suicide risk whatever the total; the scale does not establish the diagnosis.",
    recommendationCode: "HAMD_VERY_SEVERE",
    evidenceGrade: "C",
  };
}

export const calculator: CalcDefinition<typeof HamiltonDepressionInputs> = {
  id: "hamilton-depression",
  inputs: HamiltonDepressionInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 52 },
  specialty: "psychiatry",
  i18nKey: "hamiltonDepression",
  fieldsMetadata: {
    depressedMood: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    guilt: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    suicide: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    insomniaEarly: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    insomniaMiddle: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    insomniaLate: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    work: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    retardation: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    agitation: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    anxietyPsychic: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    anxietySomatic: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    somaticGastrointestinal: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    somaticGeneral: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    genital: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    hypochondriasis: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    weightLoss: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
    insight: {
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
      pmid: "14399272",
      citation:
        "HAMILTON M. A rating scale for depression. J Neurol Neurosurg Psychiatry. 1960;23(1):56-62.",
    },
  ],
};
