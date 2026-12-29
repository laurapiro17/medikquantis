import { describe, expect, it } from "vitest";
import { calculator, formula, type IceScoreInput } from "../src/ice-score";

const BASE: IceScoreInput = {
  "orientation": "4",
  "naming": "3",
  "followsCommands": "1",
  "writing": "1",
  "attention": "1",
  "unarousable": false
};

const run = (over: Partial<IceScoreInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ice-score calculator", () => {
  it("case 1: score 10 is ICE_NORMAL", () => {
    expect(run({})).toEqual({ score: 10, code: "ICE_NORMAL" });
  });

  it("case 2: score 9 is ICE_GRADE_1", () => {
    expect(run({"attention": "0"})).toEqual({ score: 9, code: "ICE_GRADE_1" });
  });

  it("case 3: score 7 is ICE_GRADE_1", () => {
    expect(run({"orientation": "1"})).toEqual({ score: 7, code: "ICE_GRADE_1" });
  });

  it("case 4: score 6 is ICE_GRADE_2", () => {
    expect(run({"orientation": "0"})).toEqual({ score: 6, code: "ICE_GRADE_2" });
  });

  it("case 5: score 3 is ICE_GRADE_2", () => {
    expect(run({"orientation": "0", "naming": "0"})).toEqual({ score: 3, code: "ICE_GRADE_2" });
  });

  it("case 6: score 2 is ICE_GRADE_3", () => {
    expect(run({"orientation": "0", "naming": "0", "writing": "0"})).toEqual({ score: 2, code: "ICE_GRADE_3" });
  });

  it("case 7: score 0 is ICE_GRADE_4", () => {
    expect(run({"unarousable": true})).toEqual({ score: 0, code: "ICE_GRADE_4" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ice-score");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 10 });
    expect(calculator.references[0].pmid).toBe("30592986");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
