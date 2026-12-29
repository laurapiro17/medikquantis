import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// EuroSCORE II: predicted in-hospital mortality after cardiac surgery, in percent
// (Nashef SA et al., 2012, PMID 22378855). Logistic model with the coefficients of
// the official calculator (euroscore.org). Age enters as 1 up to 60 years and adds
// 1 per year above 60. The tiers (<4, 4-8, >8) are a convention, not part of the model.

export const EuroscoreIiInputs = z.object({
  age: z.coerce.number().min(18).max(95),
  sex: z.enum(["male", "female"]),
  renalFunction: z.enum(["normal", "moderate", "severe", "dialysis"]),
  extracardiacArteriopathy: z.boolean(),
  poorMobility: z.boolean(),
  previousCardiacSurgery: z.boolean(),
  chronicLungDisease: z.boolean(),
  activeEndocarditis: z.boolean(),
  criticalPreoperativeState: z.boolean(),
  insulinDiabetes: z.boolean(),
  nyha: z.enum(["1", "2", "3", "4"]),
  ccs4Angina: z.boolean(),
  lvFunction: z.enum(["good", "moderate", "poor", "veryPoor"]),
  recentMi: z.boolean(),
  pulmonaryPressure: z.enum(["normal", "moderate", "severe"]),
  urgency: z.enum(["elective", "urgent", "emergency", "salvage"]),
  procedureWeight: z.enum(["isolatedCabg", "singleNonCabg", "two", "three"]),
  thoracicAorta: z.boolean(),
});

export type EuroscoreIiInput = z.infer<typeof EuroscoreIiInputs>;

const COEFFICIENTS = {
  sex: { male: 0, female: 0.2196434 },
  renalFunction: { normal: 0, moderate: 0.303553, severe: 0.8592256, dialysis: 0.6421508 },
  nyha: { "1": 0, "2": 0.1070545, "3": 0.2958358, "4": 0.5597929 },
  lvFunction: { good: 0, moderate: 0.3150652, poor: 0.8084096, veryPoor: 0.9346919 },
  pulmonaryPressure: { normal: 0, moderate: 0.1788899, severe: 0.3491475 },
  urgency: { elective: 0, urgent: 0.3174673, emergency: 0.7039121, salvage: 1.362947 },
  procedureWeight: { isolatedCabg: 0, singleNonCabg: 0.0062118, two: 0.5521478, three: 0.9724533 },
} as const;

export function formula(inputs: EuroscoreIiInput): number {
  const logit =
    -5.324537 +
    0.0285181 * (1 + Math.max(inputs.age - 60, 0)) +
    (inputs.extracardiacArteriopathy ? 0.5360268 : 0) +
    (inputs.poorMobility ? 0.2407181 : 0) +
    (inputs.previousCardiacSurgery ? 1.118599 : 0) +
    (inputs.chronicLungDisease ? 0.1886564 : 0) +
    (inputs.activeEndocarditis ? 0.6194522 : 0) +
    (inputs.criticalPreoperativeState ? 1.086517 : 0) +
    (inputs.insulinDiabetes ? 0.3542749 : 0) +
    (inputs.ccs4Angina ? 0.2226147 : 0) +
    (inputs.recentMi ? 0.1528943 : 0) +
    (inputs.thoracicAorta ? 0.6527205 : 0) +
    COEFFICIENTS.sex[inputs.sex] +
    COEFFICIENTS.renalFunction[inputs.renalFunction] +
    COEFFICIENTS.nyha[inputs.nyha] +
    COEFFICIENTS.lvFunction[inputs.lvFunction] +
    COEFFICIENTS.pulmonaryPressure[inputs.pulmonaryPressure] +
    COEFFICIENTS.urgency[inputs.urgency] +
    COEFFICIENTS.procedureWeight[inputs.procedureWeight];
  return Math.round(10000 / (1 + Math.exp(-logit))) / 100;
}

export function interpret(score: number): InterpretResult {
  if (score <= 3.99) {
    return {
      tier: "low",
      recommendation:
        "Predicted mortality below 4%, usually described as low surgical risk. These bands are common in the literature but are not part of the original model.",
      recommendationCode: "EUROSCORE2_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 8) {
    return {
      tier: "moderate",
      recommendation:
        "Predicted mortality of 4-8%, usually described as intermediate surgical risk. Discuss the options in the Heart Team. These bands are common in the literature but are not part of the original model.",
      recommendationCode: "EUROSCORE2_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Predicted mortality above 8%, usually described as high surgical risk. Discuss alternatives to surgery in the Heart Team. These bands are common in the literature but are not part of the original model.",
    recommendationCode: "EUROSCORE2_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof EuroscoreIiInputs> = {
  id: "euroscore-ii",
  inputs: EuroscoreIiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 100 },
  specialty: "cardiology",
  i18nKey: "euroscoreIi",
  fieldsMetadata: {
    age: { widget: "number", min: 18, max: 95, defaultValue: 60 },
    sex: {
      widget: "radio",
      layout: "cards",
      defaultValue: "male",
      options: [
        { value: "male" },
        { value: "female" },
      ],
    },
    renalFunction: {
      widget: "radio",
      layout: "cards",
      defaultValue: "normal",
      options: [
        { value: "normal" },
        { value: "moderate" },
        { value: "severe" },
        { value: "dialysis" },
      ],
    },
    extracardiacArteriopathy: { widget: "boolean", defaultValue: false },
    poorMobility: { widget: "boolean", defaultValue: false },
    previousCardiacSurgery: { widget: "boolean", defaultValue: false },
    chronicLungDisease: { widget: "boolean", defaultValue: false },
    activeEndocarditis: { widget: "boolean", defaultValue: false },
    criticalPreoperativeState: { widget: "boolean", defaultValue: false },
    insulinDiabetes: { widget: "boolean", defaultValue: false },
    nyha: {
      widget: "radio",
      layout: "cards",
      defaultValue: "1",
      options: [
        { value: "1" },
        { value: "2" },
        { value: "3" },
        { value: "4" },
      ],
    },
    ccs4Angina: { widget: "boolean", defaultValue: false },
    lvFunction: {
      widget: "radio",
      layout: "cards",
      defaultValue: "good",
      options: [
        { value: "good" },
        { value: "moderate" },
        { value: "poor" },
        { value: "veryPoor" },
      ],
    },
    recentMi: { widget: "boolean", defaultValue: false },
    pulmonaryPressure: {
      widget: "radio",
      layout: "cards",
      defaultValue: "normal",
      options: [
        { value: "normal" },
        { value: "moderate" },
        { value: "severe" },
      ],
    },
    urgency: {
      widget: "radio",
      layout: "cards",
      defaultValue: "elective",
      options: [
        { value: "elective" },
        { value: "urgent" },
        { value: "emergency" },
        { value: "salvage" },
      ],
    },
    procedureWeight: {
      widget: "radio",
      layout: "cards",
      defaultValue: "isolatedCabg",
      options: [
        { value: "isolatedCabg" },
        { value: "singleNonCabg" },
        { value: "two" },
        { value: "three" },
      ],
    },
    thoracicAorta: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "22378855",
      citation:
        "Nashef SA, Roques F, Sharples LD, et al. EuroSCORE II. Eur J Cardiothorac Surg. 2012;41(4):734-44; discussion 744-5.",
    },
  ],
};
