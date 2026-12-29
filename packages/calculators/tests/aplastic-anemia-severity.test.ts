import { describe, expect, it } from "vitest";
import { calculator, formula, type AplasticAnemiaSeverityInput } from "../src/aplastic-anemia-severity";

const BASE: AplasticAnemiaSeverityInput = {
  "hypocellularMarrow": false,
  "neutrophils": "normal",
  "plateletsLow": false,
  "reticulocytesLow": false
};

const run = (over: Partial<AplasticAnemiaSeverityInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("aplastic-anemia-severity calculator", () => {
  it("case 1: score 0 is AA_NON_SEVERE", () => {
    expect(run({})).toEqual({ score: 0, code: "AA_NON_SEVERE" });
  });

  it("case 2: score 1 is AA_NON_SEVERE", () => {
    expect(run({"hypocellularMarrow": true, "neutrophils": "very-low"})).toEqual({ score: 1, code: "AA_NON_SEVERE" });
  });

  it("case 3: score 2 is AA_NON_SEVERE", () => {
    expect(run({"plateletsLow": true, "reticulocytesLow": true})).toEqual({ score: 2, code: "AA_NON_SEVERE" });
  });

  it("case 4: score 2 is AA_SEVERE", () => {
    expect(run({"hypocellularMarrow": true, "plateletsLow": true, "reticulocytesLow": true})).toEqual({ score: 2, code: "AA_SEVERE" });
  });

  it("case 5: score 2 is AA_SEVERE", () => {
    expect(run({"hypocellularMarrow": true, "neutrophils": "low", "plateletsLow": true})).toEqual({ score: 2, code: "AA_SEVERE" });
  });

  it("case 6: score 2 is AA_VERY_SEVERE", () => {
    expect(run({"hypocellularMarrow": true, "neutrophils": "very-low", "plateletsLow": true})).toEqual({ score: 2, code: "AA_VERY_SEVERE" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("aplastic-anemia-severity");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 3 });
    expect(calculator.references[0].pmid).toBe("779871");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
