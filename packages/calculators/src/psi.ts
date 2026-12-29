import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Pneumonia Severity Index (PSI/PORT, Fine MJ et al., 1997, PMID 8995086).
// Class I is assigned without adding points, so totals <= 70 are reported as class I-II.

export const PsiInputs = z.object({
  age: z.coerce.number().min(18).max(120),
  sex: z.enum(["male", "female"]),
  nursingHome: z.boolean(),
  neoplasticDisease: z.boolean(),
  liverDisease: z.boolean(),
  heartFailure: z.boolean(),
  cerebrovascularDisease: z.boolean(),
  renalDisease: z.boolean(),
  alteredMentalStatus: z.boolean(),
  respiratoryRate30: z.boolean(),
  systolicBelow90: z.boolean(),
  temperatureAbnormal: z.boolean(),
  pulse125: z.boolean(),
  phBelow735: z.boolean(),
  bun30: z.boolean(),
  sodiumBelow130: z.boolean(),
  glucose250: z.boolean(),
  hematocritBelow30: z.boolean(),
  hypoxaemia: z.boolean(),
  pleuralEffusion: z.boolean(),
});

export type PsiInput = z.infer<typeof PsiInputs>;

const POINTS = {
  nursingHome: 10, neoplasticDisease: 30, liverDisease: 20, heartFailure: 10,
  cerebrovascularDisease: 10, renalDisease: 10, alteredMentalStatus: 20,
  respiratoryRate30: 20, systolicBelow90: 20, temperatureAbnormal: 15, pulse125: 10,
  phBelow735: 30, bun30: 20, sodiumBelow130: 20, glucose250: 10,
  hematocritBelow30: 10, hypoxaemia: 10, pleuralEffusion: 10,
} as const;

export function formula(inputs: PsiInput): number {
  let score = inputs.sex === "female" ? inputs.age - 10 : inputs.age;
  for (const key of Object.keys(POINTS) as (keyof typeof POINTS)[]) {
    if (inputs[key]) score += POINTS[key];
  }
  return score;
}

export function interpret(score: number): InterpretResult {
  if (score <= 70) {
    return {
      tier: "low",
      recommendation:
        "Class I-II (<= 70 points): low 30-day mortality. Consider outpatient treatment if there is no hypoxaemia or social barrier.",
      recommendationCode: "PSI_CLASS_I_II",
      evidenceGrade: "A",
    };
  }
  if (score <= 90) {
    return {
      tier: "moderate",
      recommendation:
        "Class III (71-90 points): 30-day mortality 0.9-2.8% in the original cohorts. Consider outpatient care or brief observation.",
      recommendationCode: "PSI_CLASS_III",
      evidenceGrade: "A",
    };
  }
  if (score <= 130) {
    return {
      tier: "high",
      recommendation:
        "Class IV (91-130 points): high risk. Hospital admission is recommended.",
      recommendationCode: "PSI_CLASS_IV",
      evidenceGrade: "A",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Class V (> 130 points): very high risk. Admit to hospital and assess the need for intensive care.",
    recommendationCode: "PSI_CLASS_V",
    evidenceGrade: "A",
  };
}

export const calculator: CalcDefinition<typeof PsiInputs> = {
  id: "psi",
  inputs: PsiInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 8, max: 405 },
  specialty: "pulmonology",
  i18nKey: "psi",
  fieldsMetadata: {
    age: { widget: "number", min: 18, max: 120, defaultValue: 50 },
    sex: {
      widget: "radio",
      layout: "cards",
      defaultValue: "male",
      options: [
        { value: "male" },
        { value: "female" },
      ],
    },
    nursingHome: { widget: "boolean", defaultValue: false },
    neoplasticDisease: { widget: "boolean", defaultValue: false },
    liverDisease: { widget: "boolean", defaultValue: false },
    heartFailure: { widget: "boolean", defaultValue: false },
    cerebrovascularDisease: { widget: "boolean", defaultValue: false },
    renalDisease: { widget: "boolean", defaultValue: false },
    alteredMentalStatus: { widget: "boolean", defaultValue: false },
    respiratoryRate30: { widget: "boolean", defaultValue: false },
    systolicBelow90: { widget: "boolean", defaultValue: false },
    temperatureAbnormal: { widget: "boolean", defaultValue: false },
    pulse125: { widget: "boolean", defaultValue: false },
    phBelow735: { widget: "boolean", defaultValue: false },
    bun30: { widget: "boolean", defaultValue: false },
    sodiumBelow130: { widget: "boolean", defaultValue: false },
    glucose250: { widget: "boolean", defaultValue: false },
    hematocritBelow30: { widget: "boolean", defaultValue: false },
    hypoxaemia: { widget: "boolean", defaultValue: false },
    pleuralEffusion: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "8995086",
      citation:
        "Fine MJ, Auble TE, Yealy DM, et al. A prediction rule to identify low-risk patients with community-acquired pneumonia. N Engl J Med. 1997;336(4):243-50.",
    },
  ],
};
