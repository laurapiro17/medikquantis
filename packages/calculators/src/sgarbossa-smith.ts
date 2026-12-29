import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Smith-modified Sgarbossa criteria for acute coronary occlusion in left
// bundle branch block (Smith SW et al., 2012, PMID 22939607). Unweighted:
// positive with any 1 of 3 criteria. The score is the number of criteria met.

export const SgarbossaSmithInputs = z.object({
  concordantElevation: z.boolean(),
  concordantDepression: z.boolean(),
  discordantRatio: z.boolean(),
});

export type SgarbossaSmithInput = z.infer<typeof SgarbossaSmithInputs>;

export function formula(inputs: SgarbossaSmithInput): number {
  return (
    (inputs.concordantElevation ? 1 : 0) +
    (inputs.concordantDepression ? 1 : 0) +
    (inputs.discordantRatio ? 1 : 0)
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 0) {
    return {
      tier: "low",
      recommendation:
        "No criterion met. This does not exclude acute coronary occlusion; repeat the ECG and correlate with the clinical picture and troponin.",
      recommendationCode: "SGARBOSSA_SMITH_NEGATIVE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Positive rule (at least 1 criterion). Suggests acute coronary occlusion; assess for emergency reperfusion.",
    recommendationCode: "SGARBOSSA_SMITH_POSITIVE",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof SgarbossaSmithInputs> = {
  id: "sgarbossa-smith",
  inputs: SgarbossaSmithInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 3 },
  specialty: "cardiology",
  i18nKey: "sgarbossaSmith",
  fieldsMetadata: {
    concordantElevation: { widget: "boolean", defaultValue: false },
    concordantDepression: { widget: "boolean", defaultValue: false },
    discordantRatio: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "22939607",
      citation:
        "Smith SW, Dodd KW, Henry TD, Dvorak DM, Pearce LA. Diagnosis of ST-elevation myocardial infarction in the presence of left bundle branch block with the ST-elevation to S-wave ratio in a modified Sgarbossa rule. Ann Emerg Med. 2012;60(6):766-776.",
    },
    {
      pmid: "8559200",
      citation:
        "Sgarbossa EB, Pinski SL, Barbagelata A, et al. Electrocardiographic diagnosis of evolving acute myocardial infarction in the presence of left bundle-branch block. N Engl J Med. 1996;334(8):481-487.",
    },
  ],
};
