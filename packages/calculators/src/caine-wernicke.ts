import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Caine operational criteria for Wernicke encephalopathy in chronic alcohol
// use (Caine D et al., 1997, PMID 9010400). Two of four signs are required.

export const CaineWernickeInputs = z.object({
  dietaryDeficiency: z.boolean(),
  oculomotor: z.boolean(),
  cerebellar: z.boolean(),
  mentalState: z.boolean(),
});

export type CaineWernickeInput = z.infer<typeof CaineWernickeInputs>;

export function formula(inputs: CaineWernickeInput): number {
  return (
    (inputs.dietaryDeficiency ? 1 : 0) +
    (inputs.oculomotor ? 1 : 0) +
    (inputs.cerebellar ? 1 : 0) +
    (inputs.mentalState ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Caine criteria not met (fewer than 2 of 4 signs). This does not exclude Wernicke encephalopathy if clinical suspicion persists.",
      recommendationCode: "CAINE_NOT_MET",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Caine criteria met (at least 2 of 4 signs): treat as Wernicke encephalopathy. Do not delay thiamine while awaiting tests.",
    recommendationCode: "CAINE_MET",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof CaineWernickeInputs> = {
  id: "caine-wernicke",
  inputs: CaineWernickeInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 4 },
  specialty: "psychiatry",
  i18nKey: "caineWernicke",
  fieldsMetadata: {
    dietaryDeficiency: { widget: "boolean", defaultValue: false },
    oculomotor: { widget: "boolean", defaultValue: false },
    cerebellar: { widget: "boolean", defaultValue: false },
    mentalState: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "9010400",
      citation:
        "Caine D, Halliday GM, Kril JJ, Harper CG. Operational criteria for the classification of chronic alcoholics: identification of Wernicke's encephalopathy. J Neurol Neurosurg Psychiatry. 1997;62(1):51-60.",
    },
  ],
};
