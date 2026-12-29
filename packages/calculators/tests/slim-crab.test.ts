import { describe, expect, it } from "vitest";
import { calculator, formula, type SlimCrabInput } from "../src/slim-crab";

const BASE: SlimCrabInput = {
  "clonalPlasmaCells": false,
  "plasmaCells60": false,
  "lightChainRatio": false,
  "mriLesions": false,
  "hypercalcaemia": false,
  "renalFailure": false,
  "anaemia": false,
  "boneLesions": false
};

const run = (over: Partial<SlimCrabInput>) => {
  const inputs = calculator.inputs.parse({ ...BASE, ...over });
  const score = formula(inputs);
  return { score, code: calculator.interpret(score, inputs).recommendationCode };
};

describe("slim-crab calculator", () => {
  it("case 1: score 0 is SLIMCRAB_NO_CLONAL", () => {
    expect(run({})).toEqual({ score: 0, code: "SLIMCRAB_NO_CLONAL" });
  });

  it("case 2: score 1 is SLIMCRAB_NO_CLONAL", () => {
    expect(run({"anaemia": true})).toEqual({ score: 1, code: "SLIMCRAB_NO_CLONAL" });
  });

  it("case 3: score 1 is SLIMCRAB_MET", () => {
    expect(run({"plasmaCells60": true})).toEqual({ score: 1, code: "SLIMCRAB_MET" });
  });

  it("case 4: score 0 is SLIMCRAB_NO_EVENT", () => {
    expect(run({"clonalPlasmaCells": true})).toEqual({ score: 0, code: "SLIMCRAB_NO_EVENT" });
  });

  it("case 5: score 1 is SLIMCRAB_MET", () => {
    expect(run({"clonalPlasmaCells": true, "anaemia": true})).toEqual({ score: 1, code: "SLIMCRAB_MET" });
  });

  it("case 6: score 7 is SLIMCRAB_MET", () => {
    expect(run({"clonalPlasmaCells": true, "plasmaCells60": true, "lightChainRatio": true, "mriLesions": true, "hypercalcaemia": true, "renalFailure": true, "anaemia": true, "boneLesions": true})).toEqual({ score: 7, code: "SLIMCRAB_MET" });
  });

  it("matches definition metadata", () => {
    expect(calculator.id).toBe("slim-crab");
    expect(calculator.specialty).toBe("hematology");
    expect(calculator.scoreRange).toEqual({ min: 0, max: 7 });
    expect(calculator.references[0].pmid).toBe("25439696");
    expect(Object.keys(calculator.fieldsMetadata ?? {})).toEqual(
      Object.keys(calculator.inputs.shape),
    );
  });
});
