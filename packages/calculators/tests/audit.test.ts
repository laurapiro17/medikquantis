import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type AuditInput } from "../src/audit";

const BASE: AuditInput = {
  "frequency": "0",
  "typicalDrinks": "0",
  "sixOrMore": "0",
  "unableToStop": "0",
  "failedExpectations": "0",
  "morningDrink": "0",
  "guilt": "0",
  "blackout": "0",
  "injury": "0",
  "othersConcerned": "0"
};

const run = (over: Partial<AuditInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("audit calculator", () => {
  it("case 1: score 0 is AUDIT_ZONE_I", () => {
    expect(run({})).toEqual({ score: 0, code: "AUDIT_ZONE_I" });
  });

  it("case 2: score 8 is AUDIT_ZONE_II", () => {
    expect(run({"frequency": "4", "typicalDrinks": "2", "injury": "2"})).toEqual({ score: 8, code: "AUDIT_ZONE_II" });
  });

  it("case 3: score 16 is AUDIT_ZONE_III", () => {
    expect(run({"frequency": "4", "typicalDrinks": "4", "sixOrMore": "4", "othersConcerned": "4"})).toEqual({ score: 16, code: "AUDIT_ZONE_III" });
  });

  it("case 4: score 40 is AUDIT_ZONE_IV", () => {
    expect(run({"frequency": "4", "typicalDrinks": "4", "sixOrMore": "4", "unableToStop": "4", "failedExpectations": "4", "morningDrink": "4", "guilt": "4", "blackout": "4", "injury": "4", "othersConcerned": "4"})).toEqual({ score: 40, code: "AUDIT_ZONE_IV" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(7).recommendationCode).toBe("AUDIT_ZONE_I");
    expect(interpret(8).recommendationCode).toBe("AUDIT_ZONE_II");
    expect(interpret(15).recommendationCode).toBe("AUDIT_ZONE_II");
    expect(interpret(16).recommendationCode).toBe("AUDIT_ZONE_III");
    expect(interpret(19).recommendationCode).toBe("AUDIT_ZONE_III");
    expect(interpret(20).recommendationCode).toBe("AUDIT_ZONE_IV");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("audit");
    expect(calculator.specialty).toBe("psychiatry");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 40 });
    expect(calculator.references[0].pmid).toBe("8329970");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
