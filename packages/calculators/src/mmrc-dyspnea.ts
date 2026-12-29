import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Modified MRC dyspnoea scale, 0 to 4 (Bestall JC et al., 1999, PMID 10377201).
// GOLD takes grade 2 or more as the threshold for more symptoms (PMID 36856433).

export const MmrcDyspneaInputs = z.object({
  grade: z.enum(["0", "1", "2", "3", "4"]),
});

export type MmrcDyspneaInput = z.infer<typeof MmrcDyspneaInputs>;

export function formula(inputs: MmrcDyspneaInput): number {
  return (
    Number(inputs.grade)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "mMRC 0-1: few symptoms by the GOLD threshold for COPD.",
      recommendationCode: "MMRC_FEW_SYMPTOMS",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "moderate",
    recommendation:
      "mMRC 2 or more: more symptoms by the GOLD threshold for COPD. Look for the cause and review the treatment.",
    recommendationCode: "MMRC_MORE_SYMPTOMS",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof MmrcDyspneaInputs> = {
  id: "mmrc-dyspnea",
  inputs: MmrcDyspneaInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 4 },
  specialty: "pulmonology",
  i18nKey: "mmrcDyspnea",
  fieldsMetadata: {
    grade: {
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
      pmid: "10377201",
      citation:
        "Bestall JC, Paul EA, Garrod R, et al. Usefulness of the Medical Research Council (MRC) dyspnoea scale as a measure of disability in patients with chronic obstructive pulmonary disease. Thorax. 1999;54(7):581-6.",
    },
    {
      pmid: "36856433",
      citation:
        "Agustí A, Celli BR, Criner GJ, et al. Global Initiative for Chronic Obstructive Lung Disease 2023 Report: GOLD Executive Summary. Am J Respir Crit Care Med. 2023;207(7):819-837.",
    },
  ],
};
