import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Severity of aplastic anemia, modified Camitta criteria (Camitta BM et al., 1976,
// PMID 779871); very severe subgroup from Bacigalupo A et al., 1988 (PMID 3056497).
// The score counts the peripheral blood criteria met.

export const AplasticAnemiaSeverityInputs = z.object({
  hypocellularMarrow: z.boolean(),
  neutrophils: z.enum(["normal", "low", "very-low"]),
  plateletsLow: z.boolean(),
  reticulocytesLow: z.boolean(),
});

export type AplasticAnemiaSeverityInput = z.infer<typeof AplasticAnemiaSeverityInputs>;

export function formula(inputs: AplasticAnemiaSeverityInput): number {
  return (
    (inputs.neutrophils === "normal" ? 0 : 1) +
    (inputs.plateletsLow ? 1 : 0) +
    (inputs.reticulocytesLow ? 1 : 0)
  );
}

const RESULTS = {
  AA_NON_SEVERE: {
    tier: "moderate",
    recommendation:
      "Criteria for severe disease not met: non-severe if aplastic anaemia is confirmed. Monitor counts, as it can progress.",
    recommendationCode: "AA_NON_SEVERE",
    evidenceGrade: "B",
  },
  AA_SEVERE: {
    tier: "high",
    recommendation:
      "Severe aplastic anaemia: hypocellular marrow and at least 2 of 3 blood criteria. Refer promptly to a specialised haematology centre.",
    recommendationCode: "AA_SEVERE",
    evidenceGrade: "B",
  },
  AA_VERY_SEVERE: {
    tier: "high",
    recommendation:
      "Very severe aplastic anaemia: criteria for severe disease with neutrophils below 0.2 × 10⁹/L. Very high risk of infection; urgent referral to a specialised haematology centre.",
    recommendationCode: "AA_VERY_SEVERE",
    evidenceGrade: "B",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: AplasticAnemiaSeverityInput): InterpretResult {
  if (!inputs.hypocellularMarrow || score < 2) return RESULTS.AA_NON_SEVERE;
  return inputs.neutrophils === "very-low"
    ? RESULTS.AA_VERY_SEVERE
    : RESULTS.AA_SEVERE;
}

export const calculator: CalcDefinition<typeof AplasticAnemiaSeverityInputs> = {
  id: "aplastic-anemia-severity",
  inputs: AplasticAnemiaSeverityInputs,
  formula,
  interpret,
  scoreRange: { min: 0, max: 3 },
  specialty: "hematology",
  i18nKey: "aplasticAnemiaSeverity",
  fieldsMetadata: {
    hypocellularMarrow: { widget: "boolean", defaultValue: false },
    neutrophils: {
      widget: "radio",
      layout: "cards",
      defaultValue: "normal",
      options: [
        { value: "normal" },
        { value: "low" },
        { value: "very-low" },
      ],
    },
    plateletsLow: { widget: "boolean", defaultValue: false },
    reticulocytesLow: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "779871",
      citation:
        "Camitta BM, Thomas ED, Nathan DG, et al. Severe aplastic anemia: a prospective study of the effect of early marrow transplantation on acute mortality. Blood. 1976;48(1):63-70.",
    },
    {
      pmid: "3056497",
      citation:
        "Bacigalupo A, Hows J, Gluckman E, et al. Bone marrow transplantation (BMT) versus immunosuppression for the treatment of severe aplastic anaemia (SAA): a report of the EBMT SAA working party. Br J Haematol. 1988;70(2):177-82.",
    },
  ],
};
