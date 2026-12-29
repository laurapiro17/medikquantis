import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Alcohol Use Disorders Identification Test (Saunders JB et al., 1993, PMID 8329970).
// Ten questions, 0 to 40 points; 8 or more is the usual cut-off. The tiers are the four
// WHO intervention zones.

export const AuditInputs = z.object({
  frequency: z.enum(["0", "1", "2", "3", "4"]),
  typicalDrinks: z.enum(["0", "1", "2", "3", "4"]),
  sixOrMore: z.enum(["0", "1", "2", "3", "4"]),
  unableToStop: z.enum(["0", "1", "2", "3", "4"]),
  failedExpectations: z.enum(["0", "1", "2", "3", "4"]),
  morningDrink: z.enum(["0", "1", "2", "3", "4"]),
  guilt: z.enum(["0", "1", "2", "3", "4"]),
  blackout: z.enum(["0", "1", "2", "3", "4"]),
  injury: z.enum(["0", "2", "4"]),
  othersConcerned: z.enum(["0", "2", "4"]),
});

export type AuditInput = z.infer<typeof AuditInputs>;

export function formula(inputs: AuditInput): number {
  return (
    Number(inputs.frequency) +
    Number(inputs.typicalDrinks) +
    Number(inputs.sixOrMore) +
    Number(inputs.unableToStop) +
    Number(inputs.failedExpectations) +
    Number(inputs.morningDrink) +
    Number(inputs.guilt) +
    Number(inputs.blackout) +
    Number(inputs.injury) +
    Number(inputs.othersConcerned)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 7) {
    return {
      tier: "low",
      recommendation:
        "Zone I (0-7 points): low-risk drinking or abstinence. Alcohol education.",
      recommendationCode: "AUDIT_ZONE_I",
      evidenceGrade: "B",
    };
  }
  if (score <= 15) {
    return {
      tier: "moderate",
      recommendation:
        "Zone II (8-15 points): hazardous drinking. Simple advice to cut down.",
      recommendationCode: "AUDIT_ZONE_II",
      evidenceGrade: "B",
    };
  }
  if (score <= 19) {
    return {
      tier: "high",
      recommendation:
        "Zone III (16-19 points): simple advice plus brief counselling and continued monitoring.",
      recommendationCode: "AUDIT_ZONE_III",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Zone IV (20-40 points): possible alcohol dependence. Refer to a specialist for diagnostic evaluation and treatment.",
    recommendationCode: "AUDIT_ZONE_IV",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof AuditInputs> = {
  id: "audit",
  inputs: AuditInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 40 },
  specialty: "psychiatry",
  i18nKey: "audit",
  fieldsMetadata: {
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
    unableToStop: {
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
    failedExpectations: {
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
    morningDrink: {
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
    blackout: {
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
    injury: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "2" },
        { value: "4" },
      ],
    },
    othersConcerned: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "2" },
        { value: "4" },
      ],
    },
  },
  references: [
    {
      pmid: "8329970",
      citation:
        "Saunders JB, Aasland OG, Babor TF, et al. Development of the Alcohol Use Disorders Identification Test (AUDIT): WHO Collaborative Project on Early Detection of Persons with Harmful Alcohol Consumption--II. Addiction. 1993;88(6):791-804.",
    },
  ],
};
