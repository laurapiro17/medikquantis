import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// IDSA/ATS 2007 criteria for severe community-acquired pneumonia (Mandell LA et al.,
// PMID 17278083). Severe = 1 major or >= 3 minor criteria. The score counts minor
// criteria only; a major criterion classifies as severe on its own.

export const SevereCapInputs = z.object({
  septicShock: z.boolean(),
  mechanicalVentilation: z.boolean(),
  respiratoryRate30: z.boolean(),
  pafi250: z.boolean(),
  multilobar: z.boolean(),
  confusion: z.boolean(),
  bun20: z.boolean(),
  leukopenia: z.boolean(),
  thrombocytopenia: z.boolean(),
  hypothermia: z.boolean(),
  hypotension: z.boolean(),
});

export type SevereCapInput = z.infer<typeof SevereCapInputs>;

export function formula(inputs: SevereCapInput): number {
  return (
    (inputs.respiratoryRate30 ? 1 : 0) +
    (inputs.pafi250 ? 1 : 0) +
    (inputs.multilobar ? 1 : 0) +
    (inputs.confusion ? 1 : 0) +
    (inputs.bun20 ? 1 : 0) +
    (inputs.leukopenia ? 1 : 0) +
    (inputs.thrombocytopenia ? 1 : 0) +
    (inputs.hypothermia ? 1 : 0) +
    (inputs.hypotension ? 1 : 0)
  );
}

const RESULTS = {
  SEVERE_CAP_NO: {
    tier: "low",
    recommendation:
      "Does not meet the ATS/IDSA definition of severe pneumonia (no major and fewer than 3 minor criteria).",
    recommendationCode: "SEVERE_CAP_NO",
    evidenceGrade: "A",
  },
  SEVERE_CAP_MINOR: {
    tier: "high",
    recommendation:
      "Severe pneumonia: at least 3 minor criteria. Assess the need for intensive care.",
    recommendationCode: "SEVERE_CAP_MINOR",
    evidenceGrade: "A",
  },
  SEVERE_CAP_MAJOR: {
    tier: "high",
    recommendation:
      "Severe pneumonia: at least 1 major criterion. The score only counts minor criteria. Assess the need for intensive care.",
    recommendationCode: "SEVERE_CAP_MAJOR",
    evidenceGrade: "A",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: SevereCapInput): InterpretResult {
  if (inputs.septicShock || inputs.mechanicalVentilation) {
    return RESULTS.SEVERE_CAP_MAJOR;
  }
  return score >= 3 ? RESULTS.SEVERE_CAP_MINOR : RESULTS.SEVERE_CAP_NO;
}

export const calculator: CalcDefinition<typeof SevereCapInputs> = {
  id: "severe-cap",
  inputs: SevereCapInputs,
  formula,
  interpret,
  scoreRange: { min: 0, max: 9 },
  specialty: "pulmonology",
  i18nKey: "severeCap",
  fieldsMetadata: {
    septicShock: { widget: "boolean", defaultValue: false },
    mechanicalVentilation: { widget: "boolean", defaultValue: false },
    respiratoryRate30: { widget: "boolean", defaultValue: false },
    pafi250: { widget: "boolean", defaultValue: false },
    multilobar: { widget: "boolean", defaultValue: false },
    confusion: { widget: "boolean", defaultValue: false },
    bun20: { widget: "boolean", defaultValue: false },
    leukopenia: { widget: "boolean", defaultValue: false },
    thrombocytopenia: { widget: "boolean", defaultValue: false },
    hypothermia: { widget: "boolean", defaultValue: false },
    hypotension: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "17278083",
      citation:
        "Mandell LA, Wunderink RG, Anzueto A, et al. Infectious Diseases Society of America/American Thoracic Society consensus guidelines on the management of community-acquired pneumonia in adults. Clin Infect Dis. 2007;44 Suppl 2:S27-S72.",
    },
    {
      pmid: "31573350",
      citation:
        "Metlay JP, Waterer GW, Long AC, et al. Diagnosis and treatment of adults with community-acquired pneumonia. Am J Respir Crit Care Med. 2019;200(7):e45-e67.",
    },
  ],
};
