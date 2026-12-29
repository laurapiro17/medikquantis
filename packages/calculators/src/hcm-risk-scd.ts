import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// HCM Risk-SCD: 5-year risk of sudden cardiac death in hypertrophic cardiomyopathy,
// in percent (O'Mahony C et al., 2014, PMID 24126876). Bands from the 2014 ESC
// guideline (PMID 25173338): below 4%, 4 to below 6%, 6% or more. Wall thickness stops
// at 35 mm because the model is not reliable beyond it.

export const HcmRiskScdInputs = z.object({
  age: z.coerce.number().min(16).max(115),
  maxWallThickness: z.coerce.number().min(10).max(35),
  leftAtrialDiameter: z.coerce.number().min(20).max(100),
  maxLvotGradient: z.coerce.number().min(0).max(250),
  familyHistoryScd: z.boolean(),
  nsvt: z.boolean(),
  unexplainedSyncope: z.boolean(),
});

export type HcmRiskScdInput = z.infer<typeof HcmRiskScdInputs>;

export function formula(inputs: HcmRiskScdInput): number {
  const prognosticIndex =
    0.15939858 * inputs.maxWallThickness -
    0.00294271 * inputs.maxWallThickness ** 2 +
    0.0259082 * inputs.leftAtrialDiameter +
    0.00446131 * inputs.maxLvotGradient +
    (inputs.familyHistoryScd ? 0.4583082 : 0) +
    (inputs.nsvt ? 0.82639195 : 0) +
    (inputs.unexplainedSyncope ? 0.71650361 : 0) -
    0.01799934 * inputs.age;
  const risk = 1 - 0.998 ** Math.exp(prognosticIndex);
  return Math.round(risk * 10000) / 100;
}

export function interpret(score: number): InterpretResult {
  if (score <= 3.99) {
    return {
      tier: "low",
      recommendation:
        "Estimated 5-year risk below 4%: a defibrillator is generally not indicated by the ESC bands. Not validated under 16 years, in elite athletes, or in metabolic diseases or syndromes.",
      recommendationCode: "HCM_SCD_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 5.99) {
    return {
      tier: "moderate",
      recommendation:
        "Estimated 5-year risk of 4% to below 6%: by the ESC bands a defibrillator may be considered. Not validated under 16 years, in elite athletes, or in metabolic diseases or syndromes.",
      recommendationCode: "HCM_SCD_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Estimated 5-year risk of 6% or more: by the ESC bands a defibrillator should be considered. Not validated under 16 years, in elite athletes, or in metabolic diseases or syndromes.",
    recommendationCode: "HCM_SCD_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof HcmRiskScdInputs> = {
  id: "hcm-risk-scd",
  inputs: HcmRiskScdInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 100 },
  specialty: "cardiology",
  i18nKey: "hcmRiskScd",
  fieldsMetadata: {
    age: { widget: "number", min: 16, max: 115, defaultValue: 45 },
    maxWallThickness: { widget: "number", min: 10, max: 35, defaultValue: 18 },
    leftAtrialDiameter: { widget: "number", min: 20, max: 100, defaultValue: 40 },
    maxLvotGradient: { widget: "number", min: 0, max: 250, defaultValue: 10 },
    familyHistoryScd: { widget: "boolean", defaultValue: false },
    nsvt: { widget: "boolean", defaultValue: false },
    unexplainedSyncope: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "24126876",
      citation:
        "O'Mahony C, Jichi F, Pavlou M, et al. A novel clinical risk prediction model for sudden cardiac death in hypertrophic cardiomyopathy (HCM risk-SCD). Eur Heart J. 2014;35(30):2010-20.",
    },
    {
      pmid: "25173338",
      citation:
        "Authors/Task Force members; Elliott PM, Anastasakis A, Borger MA, et al. 2014 ESC Guidelines on diagnosis and management of hypertrophic cardiomyopathy: the Task Force for the Diagnosis and Management of Hypertrophic Cardiomyopathy of the European Society of Cardiology (ESC). Eur Heart J. 2014;35(39):2733-79.",
    },
  ],
};
