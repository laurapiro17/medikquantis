import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// AUDIT-C: the three consumption questions of the AUDIT (Bush K et al., 1998,
// PMID 9738608). Positive from 4 points in men and from 3 in women (Bradley KA
// et al., 2003, PMID 12695273). Sex sets the cut-off and adds no points.

export const AuditCInputs = z.object({
  sex: z.enum(["male", "female"]),
  frequency: z.enum(["0", "1", "2", "3", "4"]),
  typicalDrinks: z.enum(["0", "1", "2", "3", "4"]),
  sixOrMore: z.enum(["0", "1", "2", "3", "4"]),
});

export type AuditCInput = z.infer<typeof AuditCInputs>;

export function formula(inputs: AuditCInput): number {
  return (
    Number(inputs.frequency) +
    Number(inputs.typicalDrinks) +
    Number(inputs.sixOrMore)
  );
}

const RESULTS = {
  AUDITC_NEGATIVE: {
    tier: "low",
    recommendation:
      "Negative screen: below the cut-off (4 points in men, 3 in women). Repeat it if drinking changes.",
    recommendationCode: "AUDITC_NEGATIVE",
    evidenceGrade: "B",
  },
  AUDITC_POSITIVE: {
    tier: "high",
    recommendation:
      "Positive screen: at or above the cut-off (4 points in men, 3 in women). Possible hazardous drinking; complete the assessment, since the AUDIT-C alone is not diagnostic.",
    recommendationCode: "AUDITC_POSITIVE",
    evidenceGrade: "B",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: AuditCInput): InterpretResult {
  const cutoff = inputs.sex === "female" ? 3 : 4;
  return score >= cutoff ? RESULTS.AUDITC_POSITIVE : RESULTS.AUDITC_NEGATIVE;
}

export const calculator: CalcDefinition<typeof AuditCInputs> = {
  id: "audit-c",
  inputs: AuditCInputs,
  formula,
  interpret: interpret,
  scoreRange: { min: 0, max: 12 },
  specialty: "psychiatry",
  i18nKey: "auditC",
  fieldsMetadata: {
    sex: {
      widget: "radio",
      layout: "cards",
      defaultValue: "male",
      options: [
        { value: "male" },
        { value: "female" },
      ],
    },
    frequency: {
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
    typicalDrinks: {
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
    sixOrMore: {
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
  },
  references: [
    {
      pmid: "9738608",
      citation:
        "Bush K, Kivlahan DR, McDonell MB, et al. The AUDIT alcohol consumption questions (AUDIT-C): an effective brief screening test for problem drinking. Ambulatory Care Quality Improvement Project (ACQUIP). Alcohol Use Disorders Identification Test. Arch Intern Med. 1998;158(16):1789-95.",
    },
    {
      pmid: "12695273",
      citation:
        "Bradley KA, Bush KR, Epler AJ, et al. Two brief alcohol-screening tests From the Alcohol Use Disorders Identification Test (AUDIT): validation in a female Veterans Affairs patient population. Arch Intern Med. 2003;163(7):821-9.",
    },
  ],
};
