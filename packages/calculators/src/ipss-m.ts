import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Molecular International Prognostic Scoring System for myelodysplastic syndromes
// (Bernard E et al., 2022, PMID 38319256). Coefficients, cohort means and cut-offs
// from the authors' reference implementation (papaemmelab/ipssm, MIT licence).
// Each term is beta * (value - mean); the sum is divided by ln 2.
// Genes left unticked count as not mutated; the authors' tool also handles missing genes.

export const IpssMInputs = z.object({
  hemoglobin: z.coerce.number().min(4).max(20),
  platelets: z.coerce.number().min(0).max(2000),
  marrowBlasts: z.coerce.number().min(0).max(30),
  cytogenetics: z.enum(["veryGood", "good", "intermediate", "poor", "veryPoor"]),
  tp53: z.enum(["none", "single", "multi"]),
  flt3: z.boolean(),
  mllPtd: z.boolean(),
  npm1: z.boolean(),
  runx1: z.boolean(),
  nras: z.boolean(),
  etv6: z.boolean(),
  idh2: z.boolean(),
  cbl: z.boolean(),
  ezh2: z.boolean(),
  u2af1: z.boolean(),
  srsf2: z.boolean(),
  dnmt3a: z.boolean(),
  asxl1: z.boolean(),
  kras: z.boolean(),
  sf3b1: z.boolean(),
  del5qWithoutComplex: z.boolean(),
  stag2: z.boolean(),
  bcor: z.boolean(),
  bcorl1: z.boolean(),
  otherGenes: z.enum(["0", "1", "2"]),
});

export type IpssMInput = z.infer<typeof IpssMInputs>;

const GENES = {
  flt3: { beta: 0.798, mean: 0.0108 },
  mllPtd: { beta: 0.798, mean: 0.0247 },
  npm1: { beta: 0.43, mean: 0.0112 },
  runx1: { beta: 0.423, mean: 0.126 },
  nras: { beta: 0.417, mean: 0.0362 },
  etv6: { beta: 0.391, mean: 0.0216 },
  idh2: { beta: 0.379, mean: 0.0429 },
  cbl: { beta: 0.295, mean: 0.0473 },
  ezh2: { beta: 0.27, mean: 0.0588 },
  u2af1: { beta: 0.247, mean: 0.0866 },
  srsf2: { beta: 0.239, mean: 0.158 },
  dnmt3a: { beta: 0.221, mean: 0.161 },
  asxl1: { beta: 0.213, mean: 0.252 },
  kras: { beta: 0.202, mean: 0.0271 },
} as const;
const CYTOGENETICS = { veryGood: 0, good: 1, intermediate: 2, poor: 3, veryPoor: 4 } as const;

export function formula(inputs: IpssMInput): number {
  const sf3b1With5q = inputs.sf3b1 && inputs.del5qWithoutComplex;
  const sf3b1Alone =
    inputs.sf3b1 &&
    !sf3b1With5q &&
    !(inputs.srsf2 || inputs.stag2 || inputs.bcor || inputs.bcorl1 || inputs.runx1 || inputs.nras);
  const residualGenes = Math.min(
    Number(inputs.stag2) + Number(inputs.bcor) + Number(inputs.bcorl1) + Number(inputs.otherGenes),
    2,
  );
  let sum =
    -0.171 * (inputs.hemoglobin - 9.87) -
    0.222 * (Math.min(inputs.platelets, 250) / 100 - 1.41) +
    0.352 * (Math.min(inputs.marrowBlasts, 20) / 5 - 0.922) +
    0.287 * (CYTOGENETICS[inputs.cytogenetics] - 1.39) +
    1.18 * (Number(inputs.tp53 === "multi") - 0.071) +
    0.504 * (Number(sf3b1With5q) - 0.0166) -
    0.0794 * (Number(sf3b1Alone) - 0.186) +
    0.231 * (residualGenes - 0.388);
  for (const gene of Object.keys(GENES) as (keyof typeof GENES)[]) {
    sum += GENES[gene].beta * (Number(inputs[gene]) - GENES[gene].mean);
  }
  // "+ 0" turns a rounded -0 into 0.
  return Math.round((sum / Math.LN2) * 100) / 100 + 0;
}

export function interpret(score: number): InterpretResult {
  if (score <= -1.5) {
    return {
      tier: "low",
      recommendation:
        "Very low risk (IPSS-M -1.5 or lower). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
      recommendationCode: "IPSSM_VERY_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= -0.5) {
    return {
      tier: "low",
      recommendation:
        "Low risk (IPSS-M above -1.5 to -0.5). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
      recommendationCode: "IPSSM_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 0) {
    return {
      tier: "moderate",
      recommendation:
        "Moderate low risk (IPSS-M above -0.5 to 0). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
      recommendationCode: "IPSSM_MODERATE_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 0.5) {
    return {
      tier: "moderate",
      recommendation:
        "Moderate high risk (IPSS-M above 0 to 0.5). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
      recommendationCode: "IPSSM_MODERATE_HIGH",
      evidenceGrade: "B",
    };
  }
  if (score <= 1.5) {
    return {
      tier: "high",
      recommendation:
        "High risk (IPSS-M above 0.5 to 1.5). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
      recommendationCode: "IPSSM_HIGH",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "Very high risk (IPSS-M above 1.5). A gene left unticked counts as not mutated, so missing results can underestimate the risk.",
    recommendationCode: "IPSSM_VERY_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof IpssMInputs> = {
  id: "ipss-m",
  inputs: IpssMInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: -5, max: 15 },
  specialty: "hematology",
  i18nKey: "ipssM",
  fieldsMetadata: {
    hemoglobin: { widget: "number", min: 4, max: 20, step: 0.1, defaultValue: 10 },
    platelets: { widget: "number", min: 0, max: 2000, defaultValue: 150 },
    marrowBlasts: { widget: "number", min: 0, max: 30, step: 0.5, defaultValue: 2 },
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
    tp53: {
      widget: "radio",
      layout: "cards",
      defaultValue: "none",
      options: [
        { value: "none" },
        { value: "single" },
        { value: "multi" },
      ],
    },
    flt3: { widget: "boolean", defaultValue: false },
    mllPtd: { widget: "boolean", defaultValue: false },
    npm1: { widget: "boolean", defaultValue: false },
    runx1: { widget: "boolean", defaultValue: false },
    nras: { widget: "boolean", defaultValue: false },
    etv6: { widget: "boolean", defaultValue: false },
    idh2: { widget: "boolean", defaultValue: false },
    cbl: { widget: "boolean", defaultValue: false },
    ezh2: { widget: "boolean", defaultValue: false },
    u2af1: { widget: "boolean", defaultValue: false },
    srsf2: { widget: "boolean", defaultValue: false },
    dnmt3a: { widget: "boolean", defaultValue: false },
    asxl1: { widget: "boolean", defaultValue: false },
    kras: { widget: "boolean", defaultValue: false },
    sf3b1: { widget: "boolean", defaultValue: false },
    del5qWithoutComplex: { widget: "boolean", defaultValue: false },
    stag2: { widget: "boolean", defaultValue: false },
    bcor: { widget: "boolean", defaultValue: false },
    bcorl1: { widget: "boolean", defaultValue: false },
    otherGenes: {
      widget: "radio",
      layout: "cards",
      defaultValue: "0",
      options: [
        { value: "0" },
        { value: "1" },
        { value: "2" },
      ],
    },
  },
  references: [
    {
      pmid: "38319256",
      citation:
        "Bernard E, Tuechler H, Greenberg PL, et al. Molecular International Prognostic Scoring System for Myelodysplastic Syndromes. NEJM Evid. 2022;1(7):EVIDoa2200008.",
    },
  ],
};
