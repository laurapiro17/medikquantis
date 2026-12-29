import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Original weighted Sgarbossa criteria for acute myocardial infarction in left bundle
// branch block (Sgarbossa EB et al., 1996, PMID 8559200). Positive from 3 points.

export const SgarbossaInputs = z.object({
  concordantElevation: z.boolean(),
  concordantDepression: z.boolean(),
  discordantElevation: z.boolean(),
});

export type SgarbossaInput = z.infer<typeof SgarbossaInputs>;

export function formula(inputs: SgarbossaInput): number {
  return (
    (inputs.concordantElevation ? 5 : 0) +
    (inputs.concordantDepression ? 3 : 0) +
    (inputs.discordantElevation ? 2 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 2) {
    return {
      tier: "low",
      recommendation:
        "Fewer than 3 points: the rule is negative, but it does not exclude myocardial infarction. Repeat the ECG, correlate with the clinical picture and troponin, and consider the Smith-modified criteria.",
      recommendationCode: "SGARBOSSA_NEGATIVE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "3 points or more: highly specific for acute myocardial infarction. Assess for emergency reperfusion.",
    recommendationCode: "SGARBOSSA_POSITIVE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof SgarbossaInputs> = {
  id: "sgarbossa",
  inputs: SgarbossaInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 10 },
  specialty: "cardiology",
  i18nKey: "sgarbossa",
  fieldsMetadata: {
    concordantElevation: { widget: "boolean", defaultValue: false },
    concordantDepression: { widget: "boolean", defaultValue: false },
    discordantElevation: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "8559200",
      citation:
        "Sgarbossa EB, Pinski SL, Barbagelata A, et al. Electrocardiographic diagnosis of evolving acute myocardial infarction in the presence of left bundle-branch block. GUSTO-1 (Global Utilization of Streptokinase and Tissue Plasminogen Activator for Occluded Coronary Arteries) Investigators. N Engl J Med. 1996;334(8):481-7.",
    },
    {
      pmid: "22939607",
      citation:
        "Smith SW, Dodd KW, Henry TD, Dvorak DM, Pearce LA. Diagnosis of ST-elevation myocardial infarction in the presence of left bundle branch block with the ST-elevation to S-wave ratio in a modified Sgarbossa rule. Ann Emerg Med. 2012;60(6):766-776.",
    },
  ],
};
