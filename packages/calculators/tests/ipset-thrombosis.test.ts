import { describe, expect, it } from "vitest";
import { calculator, formula, interpret, type IpsetThrombosisInput } from "../src/ipset-thrombosis";

const BASE: IpsetThrombosisInput = {
  "thrombosisHistory": false,
  "ageOver60": false,
  "jak2Mutated": false
};

const run = (over: Partial<IpsetThrombosisInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("ipset-thrombosis calculator", () => {
  it("case 1: score 0 is IPSET_VERY_LOW", () => {
    expect(run({})).toEqual({ score: 0, code: "IPSET_VERY_LOW" });
  });

  it("case 2: score 1 is IPSET_LOW", () => {
    expect(run({"jak2Mutated": true})).toEqual({ score: 1, code: "IPSET_LOW" });
  });

  it("case 3: score 2 is IPSET_INTERMEDIATE", () => {
    expect(run({"ageOver60": true})).toEqual({ score: 2, code: "IPSET_INTERMEDIATE" });
  });

  it("case 4: score 3 is IPSET_HIGH", () => {
    expect(run({"ageOver60": true, "jak2Mutated": true})).toEqual({ score: 3, code: "IPSET_HIGH" });
  });

  it("case 5: score 3 is IPSET_HIGH", () => {
    expect(run({"thrombosisHistory": true})).toEqual({ score: 3, code: "IPSET_HIGH" });
  });

  it("pins every tier boundary", () => {
    expect(interpret(0).recommendationCode).toBe("IPSET_VERY_LOW");
    expect(interpret(1).recommendationCode).toBe("IPSET_LOW");
    expect(interpret(1).recommendationCode).toBe("IPSET_LOW");
    expect(interpret(2).recommendationCode).toBe("IPSET_INTERMEDIATE");
    expect(interpret(2).recommendationCode).toBe("IPSET_INTERMEDIATE");
    expect(interpret(3).recommendationCode).toBe("IPSET_HIGH");
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("ipset-thrombosis");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 3 });
    expect(calculator.references[0].pmid).toBe("26617062");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
