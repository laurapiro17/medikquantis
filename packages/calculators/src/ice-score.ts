import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Immune effector cell-associated encephalopathy (ICE) score, 0-10 (ASTCT consensus,
// Lee DW et al., 2019, PMID 30592986). It is one domain of ICANS grading: 7-9 grade 1,
// 3-6 grade 2, 0-2 grade 3, unarousable grade 4.

export const IceScoreInputs = z.object({
  orientation: z.enum(["4", "3", "2", "1", "0"]),
  naming: z.enum(["3", "2", "1", "0"]),
  followsCommands: z.enum(["1", "0"]),
  writing: z.enum(["1", "0"]),
  attention: z.enum(["1", "0"]),
  unarousable: z.boolean(),
});

export type IceScoreInput = z.infer<typeof IceScoreInputs>;

export function formula(inputs: IceScoreInput): number {
  if (inputs.unarousable) return 0;
  return (
    Number(inputs.orientation) +
    Number(inputs.naming) +
    Number(inputs.followsCommands) +
    Number(inputs.writing) +
    Number(inputs.attention)
  );
}

const RESULTS = {
  ICE_NORMAL: {
    tier: "low",
    recommendation:
      "ICE 10: no impairment on this test. The final ICANS grade is that of the most severe domain: also assess consciousness, seizures, motor findings and cerebral oedema.",
    recommendationCode: "ICE_NORMAL",
    evidenceGrade: "C",
  },
  ICE_GRADE_1: {
    tier: "moderate",
    recommendation:
      "ICE 7-9: corresponds to grade 1 ICANS. The final ICANS grade is that of the most severe domain: also assess consciousness, seizures, motor findings and cerebral oedema.",
    recommendationCode: "ICE_GRADE_1",
    evidenceGrade: "C",
  },
  ICE_GRADE_2: {
    tier: "moderate",
    recommendation:
      "ICE 3-6: corresponds to grade 2 ICANS. The final ICANS grade is that of the most severe domain: also assess consciousness, seizures, motor findings and cerebral oedema.",
    recommendationCode: "ICE_GRADE_2",
    evidenceGrade: "C",
  },
  ICE_GRADE_3: {
    tier: "high",
    recommendation:
      "ICE 0-2: corresponds to grade 3 ICANS. Urgent assessment. The final ICANS grade is that of the most severe domain: also assess consciousness, seizures, motor findings and cerebral oedema.",
    recommendationCode: "ICE_GRADE_3",
    evidenceGrade: "C",
  },
  ICE_GRADE_4: {
    tier: "high",
    recommendation:
      "ICE 0 in an unarousable patient: corresponds to grade 4 ICANS. Emergency. The final ICANS grade is that of the most severe domain: also assess consciousness, seizures, motor findings and cerebral oedema.",
    recommendationCode: "ICE_GRADE_4",
    evidenceGrade: "C",
  },
} as const satisfies Record<string, InterpretResult>;

export function interpret(score: number, inputs: IceScoreInput): InterpretResult {
  if (inputs.unarousable) return RESULTS.ICE_GRADE_4;
  if (score <= 2) return RESULTS.ICE_GRADE_3;
  if (score <= 6) return RESULTS.ICE_GRADE_2;
  if (score <= 9) return RESULTS.ICE_GRADE_1;
  return RESULTS.ICE_NORMAL;
}

export const calculator: CalcDefinition<typeof IceScoreInputs> = {
  id: "ice-score",
  inputs: IceScoreInputs,
  formula,
  interpret,
  scoreRange: { min: 0, max: 10 },
  specialty: "hematology",
  i18nKey: "iceScore",
  fieldsMetadata: {
    orientation: {
      widget: "radio",
      layout: "cards",
      defaultValue: "4",
      options: [
        { value: "4" },
        { value: "3" },
        { value: "2" },
        { value: "1" },
        { value: "0" },
      ],
    },
    naming: {
      widget: "radio",
      layout: "cards",
      defaultValue: "3",
      options: [
        { value: "3" },
        { value: "2" },
        { value: "1" },
        { value: "0" },
      ],
    },
    followsCommands: {
      widget: "radio",
      layout: "cards",
      defaultValue: "1",
      options: [
        { value: "1" },
        { value: "0" },
      ],
    },
    writing: {
      widget: "radio",
      layout: "cards",
      defaultValue: "1",
      options: [
        { value: "1" },
        { value: "0" },
      ],
    },
    attention: {
      widget: "radio",
      layout: "cards",
      defaultValue: "1",
      options: [
        { value: "1" },
        { value: "0" },
      ],
    },
    unarousable: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "30592986",
      citation:
        "Lee DW, Santomasso BD, Locke FL, et al. ASTCT Consensus Grading for Cytokine Release Syndrome and Neurologic Toxicity Associated with Immune Effector Cells. Biol Blood Marrow Transplant. 2019;25(4):625-638.",
    },
  ],
};
