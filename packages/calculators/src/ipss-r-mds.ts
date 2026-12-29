import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Revised International Prognostic Scoring System for myelodysplastic syndromes
// (Greenberg PL et al., 2012, PMID 22740453). The id carries "-mds" because "ipss"
// is the prostate symptom score.

export const IpssRMdsInputs = z.object({
  cytogenetics: z.enum(["veryGood", "good", "intermediate", "poor", "veryPoor"]),
  marrowBlasts: z.enum(["upTo2", "from2To5", "from5To10", "over10"]),
  hemoglobin: z.enum(["atLeast10", "from8To10", "below8"]),
  platelets: z.enum(["atLeast100", "from50To100", "below50"]),
  neutrophils: z.enum(["atLeast08", "below08"]),
});

export type IpssRMdsInput = z.infer<typeof IpssRMdsInputs>;

const CYTOGENETICS_POINTS = { "veryGood": 0, "good": 1, "intermediate": 2, "poor": 3, "veryPoor": 4 } as const;
const MARROW_BLASTS_POINTS = { "upTo2": 0, "from2To5": 1, "from5To10": 2, "over10": 3 } as const;
const HEMOGLOBIN_POINTS = { "atLeast10": 0, "from8To10": 1, "below8": 1.5 } as const;
const PLATELETS_POINTS = { "atLeast100": 0, "from50To100": 0.5, "below50": 1 } as const;
const NEUTROPHILS_POINTS = { "atLeast08": 0, "below08": 0.5 } as const;

export function formula(inputs: IpssRMdsInput): number {
  return (
    CYTOGENETICS_POINTS[inputs.cytogenetics] +
    MARROW_BLASTS_POINTS[inputs.marrowBlasts] +
    HEMOGLOBIN_POINTS[inputs.hemoglobin] +
    PLATELETS_POINTS[inputs.platelets] +
    NEUTROPHILS_POINTS[inputs.neutrophils]
  );
}

export function interpret(score: number): InterpretResult {
  if (score <= 1.5) {
    return {
      tier: "low",
      recommendation:
        "Very low risk (0-1.5 points). Median overall survival was 8.8 years in the original untreated cohort.",
      recommendationCode: "IPSSR_VERY_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 3) {
    return {
      tier: "low",
      recommendation:
        "Low risk (2-3 points). Median overall survival was 5.3 years in the original untreated cohort.",
      recommendationCode: "IPSSR_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 4.5) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk (3.5-4.5 points). Median overall survival was 3.0 years in the original untreated cohort.",
      recommendationCode: "IPSSR_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  if (score <= 6) {
    return {
      tier: "high",
      recommendation:
        "High risk (5-6 points). Median overall survival was 1.6 years in the original untreated cohort.",
      recommendationCode: "IPSSR_HIGH",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Very high risk (more than 6 points). Median overall survival was 0.8 years in the original untreated cohort.",
    recommendationCode: "IPSSR_VERY_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof IpssRMdsInputs> = {
  id: "ipss-r-mds",
  inputs: IpssRMdsInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 10.0 },
  specialty: "hematology",
  i18nKey: "ipssRMds",
  fieldsMetadata: {
    cytogenetics: {
      widget: "radio",
      layout: "cards",
      defaultValue: "veryGood",
      options: [
        { value: "veryGood" },
        { value: "good" },
        { value: "intermediate" },
        { value: "poor" },
        { value: "veryPoor" },
      ],
    },
    marrowBlasts: {
      widget: "radio",
      layout: "cards",
      defaultValue: "upTo2",
      options: [
        { value: "upTo2" },
        { value: "from2To5" },
        { value: "from5To10" },
        { value: "over10" },
      ],
    },
    hemoglobin: {
      widget: "radio",
      layout: "cards",
      defaultValue: "atLeast10",
      options: [
        { value: "atLeast10" },
        { value: "from8To10" },
        { value: "below8" },
      ],
    },
    platelets: {
      widget: "radio",
      layout: "cards",
      defaultValue: "atLeast100",
      options: [
        { value: "atLeast100" },
        { value: "from50To100" },
        { value: "below50" },
      ],
    },
    neutrophils: {
      widget: "radio",
      layout: "cards",
      defaultValue: "atLeast08",
      options: [
        { value: "atLeast08" },
        { value: "below08" },
      ],
    },
  },
  references: [
    {
      pmid: "22740453",
      citation:
        "Greenberg PL, Tuechler H, Schanz J, et al. Revised international prognostic scoring system for myelodysplastic syndromes. Blood. 2012;120(12):2454-65.",
    },
  ],
};
