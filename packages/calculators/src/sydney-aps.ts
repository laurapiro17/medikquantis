import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Revised Sapporo (Sydney) classification criteria for antiphospholipid syndrome
// (Miyakis S et al., 2006, PMID 16420554): at least 1 clinical and 1 laboratory
// criterion. The score counts the domains met. Newer criteria: PMID 37635643.

export const SydneyApsInputs = z.object({
  vascularThrombosis: z.boolean(),
  fetalDeath: z.boolean(),
  prematureBirth: z.boolean(),
  recurrentAbortion: z.boolean(),
  lupusAnticoagulant: z.boolean(),
  anticardiolipin: z.boolean(),
  antiBeta2Gp1: z.boolean(),
});

export type SydneyApsInput = z.infer<typeof SydneyApsInputs>;

export function formula(inputs: SydneyApsInput): number {
  const clinical =
    inputs.vascularThrombosis ||
    inputs.fetalDeath ||
    inputs.prematureBirth ||
    inputs.recurrentAbortion;
  const laboratory =
    inputs.lupusAnticoagulant || inputs.anticardiolipin || inputs.antiBeta2Gp1;
  return (clinical ? 1 : 0) + (laboratory ? 1 : 0);
}

export function interpret(score: number): InterpretResult {
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Sydney criteria not met: at least 1 clinical and 1 laboratory criterion are required. These are classification criteria and do not rule out the diagnosis.",
      recommendationCode: "SYDNEY_APS_NOT_MET",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Sydney criteria met, provided that at least 12 weeks and no more than 5 years separate the positive antibody test and the clinical event. The 2023 ACR/EULAR criteria are more specific (99% versus 86%) but less sensitive (84% versus 99%).",
    recommendationCode: "SYDNEY_APS_MET",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof SydneyApsInputs> = {
  id: "sydney-aps",
  inputs: SydneyApsInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 2 },
  specialty: "hematology",
  i18nKey: "sydneyAps",
  fieldsMetadata: {
    vascularThrombosis: { widget: "boolean", defaultValue: false },
    fetalDeath: { widget: "boolean", defaultValue: false },
    prematureBirth: { widget: "boolean", defaultValue: false },
    recurrentAbortion: { widget: "boolean", defaultValue: false },
    lupusAnticoagulant: { widget: "boolean", defaultValue: false },
    anticardiolipin: { widget: "boolean", defaultValue: false },
    antiBeta2Gp1: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "16420554",
      citation:
        "Miyakis S, Lockshin MD, Atsumi T, et al. International consensus statement on an update of the classification criteria for definite antiphospholipid syndrome (APS). J Thromb Haemost. 2006;4(2):295-306.",
    },
    {
      pmid: "37635643",
      citation:
        "Barbhaiya M, Zuily S, Naden R, et al. The 2023 ACR/EULAR Antiphospholipid Syndrome Classification Criteria. Arthritis Rheumatol. 2023;75(10):1687-1702.",
    },
  ],
};
