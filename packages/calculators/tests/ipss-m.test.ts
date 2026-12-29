import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type IpssMInput } from "../src/ipss-m";

const BASE: IpssMInput = {
  "hemoglobin": 10,
  "platelets": 150,
  "marrowBlasts": 2,
  "cytogenetics": "veryGood",
  "tp53": "none",
  "flt3": false,
  "mllPtd": false,
  "npm1": false,
  "runx1": false,
  "nras": false,
  "etv6": false,
  "idh2": false,
  "cbl": false,
  "ezh2": false,
  "u2af1": false,
  "srsf2": false,
  "dnmt3a": false,
  "asxl1": false,
  "kras": false,
  "sf3b1": false,
  "del5qWithoutComplex": false,
  "stag2": false,
  "bcor": false,
  "bcorl1": false,
  "otherGenes": "0"
};

const run = (over: Partial<IpssMInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ipss-m calculator", () => {
  it("case 1: score 4.55 is IPSSM_VERY_HIGH", () => {
    expect(run({"hemoglobin": 7.5, "platelets": 23, "marrowBlasts": 16, "cytogenetics": "veryPoor", "tp53": "multi", "otherGenes": "1"})).toEqual({ score: 4.55, code: "IPSSM_VERY_HIGH" });
  });

  it("case 2: score 0 is IPSSM_MODERATE_LOW", () => {
    expect(run({"hemoglobin": 10, "platelets": 10, "marrowBlasts": 10, "cytogenetics": "veryGood", "bcor": true})).toEqual({ score: 0, code: "IPSSM_MODERATE_LOW" });
  });

  it("case 3: score 0.3 is IPSSM_MODERATE_HIGH", () => {
    expect(run({"hemoglobin": 9.6, "platelets": 281, "marrowBlasts": 9, "cytogenetics": "good", "asxl1": true, "srsf2": true, "stag2": true})).toEqual({ score: 0.3, code: "IPSSM_MODERATE_HIGH" });
  });

  it("case 4: score 0.63 is IPSSM_HIGH", () => {
    expect(run({"hemoglobin": 9.6, "platelets": 281, "marrowBlasts": 9, "cytogenetics": "good", "asxl1": true, "srsf2": true, "stag2": true, "otherGenes": "2"})).toEqual({ score: 0.63, code: "IPSSM_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(-1.5).recommendationCode).toBe("IPSSM_VERY_LOW");
    expect(interpret(-1.49).recommendationCode).toBe("IPSSM_LOW");
    expect(interpret(-0.5).recommendationCode).toBe("IPSSM_LOW");
    expect(interpret(-0.49).recommendationCode).toBe("IPSSM_MODERATE_LOW");
    expect(interpret(0).recommendationCode).toBe("IPSSM_MODERATE_LOW");
    expect(interpret(0.01).recommendationCode).toBe("IPSSM_MODERATE_HIGH");
    expect(interpret(0.5).recommendationCode).toBe("IPSSM_MODERATE_HIGH");
    expect(interpret(0.51).recommendationCode).toBe("IPSSM_HIGH");
    expect(interpret(1.5).recommendationCode).toBe("IPSSM_HIGH");
    expect(interpret(1.51).recommendationCode).toBe("IPSSM_VERY_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ipss-m");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: -5, max: 15 });
    expect(calculator.references[0].pmid).toBe("38319256");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
