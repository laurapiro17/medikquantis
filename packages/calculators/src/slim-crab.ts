import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// IMWG criteria for multiple myeloma, SLiM-CRAB (Rajkumar SV et al., 2014,
// PMID 25439696): clonal plasma cells >= 10% or a biopsy-proven plasmacytoma, plus at
// least 1 myeloma-defining event. Diagnostic criteria, not a severity score: the number
// counts the events.

export const SlimCrabInputs = z.object({
  clonalPlasmaCells: z.boolean(),
  plasmaCells60: z.boolean(),
  lightChainRatio: z.boolean(),
  mriLesions: z.boolean(),
  hypercalcaemia: z.boolean(),
  renalFailure: z.boolean(),
  anaemia: z.boolean(),
  boneLesions: z.boolean(),
});

export type SlimCrabInput = z.infer<typeof SlimCrabInputs>;

export function formula(inputs: SlimCrabInput): number {
  return (
    (inputs.plasmaCells60 ? 1 : 0) +
    (inputs.lightChainRatio ? 1 : 0) +
    (inputs.mriLesions ? 1 : 0) +
    (inputs.hypercalcaemia ? 1 : 0) +
    (inputs.renalFailure ? 1 : 0) +
    (inputs.anaemia ? 1 : 0) +
    (inputs.boneLesions ? 1 : 0)
  );
}

const RESULTS = {
  SLIMCRAB_NO_CLONAL: {
    tier: "low",
    recommendation:
      "The requirement is not met (clonal plasma cells >= 10% or plasmacytoma), so these criteria do not support multiple myeloma. Look for another cause of any abnormality ticked.",
    recommendationCode: "SLIMCRAB_NO_CLONAL",
    evidenceGrade: "B",
  },
  SLIMCRAB_NO_EVENT: {
    tier: "moderate",
    recommendation:
      "Clonal plasma cells or plasmacytoma without a myeloma-defining event: criteria for multiple myeloma not met. Consider smouldering myeloma or solitary plasmacytoma, with haematology follow-up.",
    recommendationCode: "SLIMCRAB_NO_EVENT",
    evidenceGrade: "B",
  },
  SLIMCRAB_MET: {
    tier: "high",
    recommendation:
      "Criteria for multiple myeloma met: the requirement plus at least 1 defining event. CRAB findings count only if attributable to the plasma cell disorder. Refer to haematology.",
    recommendationCode: "SLIMCRAB_MET",
    evidenceGrade: "B",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: SlimCrabInput): InterpretResult {
  // 60% clonal plasma cells also meets the 10% requirement.
  if (!inputs.clonalPlasmaCells && !inputs.plasmaCells60) {
    return RESULTS.SLIMCRAB_NO_CLONAL;
  }
  return score > 0 ? RESULTS.SLIMCRAB_MET : RESULTS.SLIMCRAB_NO_EVENT;
}

export const calculator: CalcDefinition<typeof SlimCrabInputs> = {
  id: "slim-crab",
  inputs: SlimCrabInputs,
  formula,
  interpret,
  scoreRange: { min: 0, max: 7 },
  specialty: "hematology",
  i18nKey: "slimCrab",
  fieldsMetadata: {
    clonalPlasmaCells: { widget: "boolean", defaultValue: false },
    plasmaCells60: { widget: "boolean", defaultValue: false },
    lightChainRatio: { widget: "boolean", defaultValue: false },
    mriLesions: { widget: "boolean", defaultValue: false },
    hypercalcaemia: { widget: "boolean", defaultValue: false },
    renalFailure: { widget: "boolean", defaultValue: false },
    anaemia: { widget: "boolean", defaultValue: false },
    boneLesions: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "25439696",
      citation:
        "Rajkumar SV, Dimopoulos MA, Palumbo A, et al. International Myeloma Working Group updated criteria for the diagnosis of multiple myeloma. Lancet Oncol. 2014;15(12):e538-48.",
    },
  ],
};
