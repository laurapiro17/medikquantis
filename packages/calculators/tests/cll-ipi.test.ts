import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type CllIpiInput } from "../src/cll-ipi";

const BASE: CllIpiInput = {
  "tp53": false,
  "ighvUnmutated": false,
  "beta2Over35": false,
  "advancedStage": false,
  "ageOver65": false
};

const run = (over: Partial<CllIpiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("cll-ipi calculator", () => {
  it("case 1: score 0 is CLLIPI_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "CLLIPI_LOW" });
  });

  it("case 2: score 3 is CLLIPI_INTERMEDIATE", () => {
    expect(run({"ighvUnmutated": true, "ageOver65": true})).toEqual({ score: 3, code: "CLLIPI_INTERMEDIATE" });
  });

  it("case 3: score 4 is CLLIPI_HIGH", () => {
    expect(run({"tp53": true})).toEqual({ score: 4, code: "CLLIPI_HIGH" });
  });

  it("case 4: score 10 is CLLIPI_VERY_HIGH", () => {
    expect(run({"tp53": true, "ighvUnmutated": true, "beta2Over35": true, "advancedStage": true, "ageOver65": true})).toEqual({ score: 10, code: "CLLIPI_VERY_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("CLLIPI_LOW");
    expect(interpret(2).recommendationCode).toBe("CLLIPI_INTERMEDIATE");
    expect(interpret(3).recommendationCode).toBe("CLLIPI_INTERMEDIATE");
    expect(interpret(4).recommendationCode).toBe("CLLIPI_HIGH");
    expect(interpret(6).recommendationCode).toBe("CLLIPI_HIGH");
    expect(interpret(7).recommendationCode).toBe("CLLIPI_VERY_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("cll-ipi");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 10 });
    expect(calculator.references[0].pmid).toBe("27185642");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
