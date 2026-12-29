import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type SydneyApsInput } from "../src/sydney-aps";

const BASE: SydneyApsInput = {
  "vascularThrombosis": false,
  "fetalDeath": false,
  "prematureBirth": false,
  "recurrentAbortion": false,
  "lupusAnticoagulant": false,
  "anticardiolipin": false,
  "antiBeta2Gp1": false
};

const run = (over: Partial<SydneyApsInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("sydney-aps calculator", () => {
  it("case 1: score 0 is SYDNEY_APS_NOT_MET", () => {
    expect(run({})).toEqual({ score: 0, code: "SYDNEY_APS_NOT_MET" });
  });

  it("case 2: score 1 is SYDNEY_APS_NOT_MET", () => {
    expect(run({"vascularThrombosis": true, "fetalDeath": true})).toEqual({ score: 1, code: "SYDNEY_APS_NOT_MET" });
  });

  it("case 3: score 1 is SYDNEY_APS_NOT_MET", () => {
    expect(run({"lupusAnticoagulant": true, "anticardiolipin": true, "antiBeta2Gp1": true})).toEqual({ score: 1, code: "SYDNEY_APS_NOT_MET" });
  });

  it("case 4: score 2 is SYDNEY_APS_MET", () => {
    expect(run({"recurrentAbortion": true, "antiBeta2Gp1": true})).toEqual({ score: 2, code: "SYDNEY_APS_MET" });
  });

  it("case 5: score 2 is SYDNEY_APS_MET", () => {
    expect(run({"vascularThrombosis": true, "lupusAnticoagulant": true})).toEqual({ score: 2, code: "SYDNEY_APS_MET" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(1).recommendationCode).toBe("SYDNEY_APS_NOT_MET");
    expect(interpret(2).recommendationCode).toBe("SYDNEY_APS_MET");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("sydney-aps");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 2 });
    expect(calculator.references[0].pmid).toBe("16420554");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
