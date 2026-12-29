import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type IpssRMdsInput } from "../src/ipss-r-mds";

const BASE: IpssRMdsInput = {
  "cytogenetics": "veryGood",
  "marrowBlasts": "upTo2",
  "hemoglobin": "atLeast10",
  "platelets": "atLeast100",
  "neutrophils": "atLeast08"
};

const run = (over: Partial<IpssRMdsInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ipss-r-mds calculator", () => {
  it("case 1: score 0 is IPSSR_VERY_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "IPSSR_VERY_LOW" });
  });

  it("case 2: score 2 is IPSSR_LOW", () => {
    expect(run({"cytogenetics": "good", "hemoglobin": "from8To10"})).toEqual({ score: 2, code: "IPSSR_LOW" });
  });

  it("case 3: score 4 is IPSSR_INTERMEDIATE", () => {
    expect(run({"cytogenetics": "intermediate", "marrowBlasts": "from2To5", "platelets": "from50To100", "neutrophils": "below08"})).toEqual({ score: 4, code: "IPSSR_INTERMEDIATE" });
  });

  it("case 4: score 5.5 is IPSSR_HIGH", () => {
    expect(run({"cytogenetics": "good", "marrowBlasts": "from5To10", "hemoglobin": "below8", "platelets": "below50"})).toEqual({ score: 5.5, code: "IPSSR_HIGH" });
  });

  it("case 5: score 10 is IPSSR_VERY_HIGH", () => {
    expect(run({"cytogenetics": "veryPoor", "marrowBlasts": "over10", "hemoglobin": "below8", "platelets": "below50", "neutrophils": "below08"})).toEqual({ score: 10, code: "IPSSR_VERY_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1.5).recommendationCode).toBe("IPSSR_VERY_LOW");
    expect(interpret(2.0).recommendationCode).toBe("IPSSR_LOW");
    expect(interpret(3).recommendationCode).toBe("IPSSR_LOW");
    expect(interpret(3.5).recommendationCode).toBe("IPSSR_INTERMEDIATE");
    expect(interpret(4.5).recommendationCode).toBe("IPSSR_INTERMEDIATE");
    expect(interpret(5.0).recommendationCode).toBe("IPSSR_HIGH");
    expect(interpret(6).recommendationCode).toBe("IPSSR_HIGH");
    expect(interpret(6.5).recommendationCode).toBe("IPSSR_VERY_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ipss-r-mds");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 10.0 });
    expect(calculator.references[0].pmid).toBe("22740453");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
