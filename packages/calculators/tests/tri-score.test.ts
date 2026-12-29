import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type TriScoreInput } from "../src/tri-score";

const BASE: TriScoreInput = {
  "age70": false,
  "nyha34": false,
  "rightHeartFailure": false,
  "furosemide125": false,
  "gfrBelow30": false,
  "bilirubinHigh": false,
  "lvefBelow60": false,
  "rvDysfunction": false
};

const run = (over: Partial<TriScoreInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("tri-score calculator", () => {
  it("case 1: score 0 is TRISCORE_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "TRISCORE_LOW" });
  });

  it("case 2: score 4 is TRISCORE_INTERMEDIATE", () => {
    expect(run({"age70": true, "nyha34": true, "rightHeartFailure": true})).toEqual({ score: 4, code: "TRISCORE_INTERMEDIATE" });
  });

  it("case 3: score 6 is TRISCORE_HIGH", () => {
    expect(run({"rightHeartFailure": true, "furosemide125": true, "bilirubinHigh": true})).toEqual({ score: 6, code: "TRISCORE_HIGH" });
  });

  it("case 4: score 12 is TRISCORE_HIGH", () => {
    expect(run({"age70": true, "nyha34": true, "rightHeartFailure": true, "furosemide125": true, "gfrBelow30": true, "bilirubinHigh": true, "lvefBelow60": true, "rvDysfunction": true})).toEqual({ score: 12, code: "TRISCORE_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(3).recommendationCode).toBe("TRISCORE_LOW");
    expect(interpret(4).recommendationCode).toBe("TRISCORE_INTERMEDIATE");
    expect(interpret(5).recommendationCode).toBe("TRISCORE_INTERMEDIATE");
    expect(interpret(6).recommendationCode).toBe("TRISCORE_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("tri-score");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 12 });
    expect(calculator.references[0].pmid).toBe("34586392");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
