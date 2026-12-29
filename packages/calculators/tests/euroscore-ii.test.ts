import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type EuroscoreIiInput } from "../src/euroscore-ii";

const BASE: EuroscoreIiInput = {
  "age": 60,
  "sex": "male",
  "renalFunction": "normal",
  "extracardiacArteriopathy": false,
  "poorMobility": false,
  "previousCardiacSurgery": false,
  "chronicLungDisease": false,
  "activeEndocarditis": false,
  "criticalPreoperativeState": false,
  "insulinDiabetes": false,
  "nyha": "1",
  "ccs4Angina": false,
  "lvFunction": "good",
  "recentMi": false,
  "pulmonaryPressure": "normal",
  "urgency": "elective",
  "procedureWeight": "isolatedCabg",
  "thoracicAorta": false
};

const run = (over: Partial<EuroscoreIiInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("euroscore-ii calculator", () => {
  it("case 1: score 0.5 is EUROSCORE2_LOW", () => {
    expect(run({})).toEqual({ score: 0.5, code: "EUROSCORE2_LOW" });
  });

  it("case 2: score 2.97 is EUROSCORE2_LOW", () => {
    expect(run({"age": 75, "sex": "female", "renalFunction": "severe", "nyha": "3", "procedureWeight": "singleNonCabg"})).toEqual({ score: 2.97, code: "EUROSCORE2_LOW" });
  });

  it("case 3: score 16.22 is EUROSCORE2_HIGH", () => {
    expect(run({"age": 78, "renalFunction": "severe", "previousCardiacSurgery": true, "nyha": "3", "lvFunction": "moderate", "procedureWeight": "two"})).toEqual({ score: 16.22, code: "EUROSCORE2_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(3.99).recommendationCode).toBe("EUROSCORE2_LOW");
    expect(interpret(4.0).recommendationCode).toBe("EUROSCORE2_INTERMEDIATE");
    expect(interpret(8).recommendationCode).toBe("EUROSCORE2_INTERMEDIATE");
    expect(interpret(8.01).recommendationCode).toBe("EUROSCORE2_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("euroscore-ii");
    expect(calculator.specialty).toBe("cardiology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 100 });
    expect(calculator.references[0].pmid).toBe("22378855");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
