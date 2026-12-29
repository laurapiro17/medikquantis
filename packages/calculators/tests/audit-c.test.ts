import { describe, expect, it } from "vitest";
import { calculator, formula, type AuditCInput } from "../src/audit-c";

const BASE: AuditCInput = {
  "sex": "male",
  "frequency": "0",
  "typicalDrinks": "0",
  "sixOrMore": "0"
};

const run = (over: Partial<AuditCInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("audit-c calculator", () => {
  it("case 1: score 0 is AUDITC_NEGATIVE", () => {
    expect(run({})).toEqual({ score: 0, code: "AUDITC_NEGATIVE" });
  });

  it("case 2: score 3 is AUDITC_NEGATIVE", () => {
    expect(run({"frequency": "3"})).toEqual({ score: 3, code: "AUDITC_NEGATIVE" });
  });

  it("case 3: score 3 is AUDITC_POSITIVE", () => {
    expect(run({"sex": "female", "frequency": "3"})).toEqual({ score: 3, code: "AUDITC_POSITIVE" });
  });

  it("case 4: score 2 is AUDITC_NEGATIVE", () => {
    expect(run({"sex": "female", "frequency": "2"})).toEqual({ score: 2, code: "AUDITC_NEGATIVE" });
  });

  it("case 5: score 4 is AUDITC_POSITIVE", () => {
    expect(run({"frequency": "3", "typicalDrinks": "1"})).toEqual({ score: 4, code: "AUDITC_POSITIVE" });
  });

  it("case 6: score 12 is AUDITC_POSITIVE", () => {
    expect(run({"frequency": "4", "typicalDrinks": "4", "sixOrMore": "4"})).toEqual({ score: 12, code: "AUDITC_POSITIVE" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("audit-c");
    expect(calculator.specialty).toBe("psychiatry");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 12 });
    expect(calculator.references[0].pmid).toBe("9738608");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
