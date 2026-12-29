import { z } from "zod";
import type { CalcDefinition, InterpretResult } from "./types";

// Revised IPSET-thrombosis for essential thrombocythaemia (Barbui T et al., 2015,
// PMID 26617062). Ordered categories, not a point sum: 0 very low, 1 low,
// 2 intermediate, 3 high.

export const IpsetThrombosisInputs = z.object({
  thrombosisHistory: z.boolean(),
  ageOver60: z.boolean(),
  jak2Mutated: z.boolean(),
});

export type IpsetThrombosisInput = z.infer<typeof IpsetThrombosisInputs>;

export function formula(inputs: IpsetThrombosisInput): number {
  if (inputs.thrombosisHistory) return 3;
  if (inputs.ageOver60) return inputs.jak2Mutated ? 3 : 2;
  return inputs.jak2Mutated ? 1 : 0;
}

export function interpret(score: number): InterpretResult {
  if (score <= 0) {
    return {
      tier: "low",
      recommendation:
        "Very low risk: no thrombosis history, age 60 or under, JAK2 unmutated. The authors do not insist on aspirin without cardiovascular risk factors, and advise once-daily aspirin when they are present.",
      recommendationCode: "IPSET_VERY_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 1) {
    return {
      tier: "low",
      recommendation:
        "Low risk: no thrombosis history, age 60 or under, JAK2 mutated. Low-dose aspirin is usually considered; the authors regard twice-daily dosing as reasonable but not mandatory, especially with cardiovascular risk factors.",
      recommendationCode: "IPSET_LOW",
      evidenceGrade: "B",
    };
  }
  if (score <= 2) {
    return {
      tier: "moderate",
      recommendation:
        "Intermediate risk: no thrombosis history, age over 60, JAK2 unmutated. Individualise cytoreduction and antiplatelet therapy with haematology.",
      recommendationCode: "IPSET_INTERMEDIATE",
      evidenceGrade: "B",
    };
  }
  return {
    tier: "high",
    recommendation:
      "High risk: previous thrombosis, or age over 60 with JAK2 mutation. Specialist assessment for cytoreduction plus antithrombotic therapy.",
    recommendationCode: "IPSET_HIGH",
    evidenceGrade: "B",
  };
}

export const calculator: CalcDefinition<typeof IpsetThrombosisInputs> = {
  id: "ipset-thrombosis",
  inputs: IpsetThrombosisInputs,
  formula,
  interpret: (score) => interpret(score),
  scoreRange: { min: 0, max: 3 },
  specialty: "hematology",
  i18nKey: "ipsetThrombosis",
  fieldsMetadata: {
    thrombosisHistory: { widget: "boolean", defaultValue: false },
    ageOver60: { widget: "boolean", defaultValue: false },
    jak2Mutated: { widget: "boolean", defaultValue: false },
  },
  references: [
    {
      pmid: "26617062",
      citation:
        "Barbui T, Vannucchi AM, Buxhofer-Ausch V, et al. Practice-relevant revision of IPSET-thrombosis based on 1019 patients with WHO-defined essential thrombocythemia. Blood Cancer J. 2015;5(11):e369.",
    },
  ],
};
