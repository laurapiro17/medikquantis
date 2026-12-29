import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getCalc, listCalcs, type FieldUIMetadata } from "@medcalc/calculators";
import ca from "../messages/ca.json";
import es from "../messages/es.json";
import en from "../messages/en.json";

const LOCALES = { ca, es, en } as Record<string, Record<string, any>>;
const PAGES_DIR = path.resolve(__dirname, "../src/app/[locale]");
const COMPONENTS_DIR = path.resolve(__dirname, "../src/components");

const pages = readdirSync(PAGES_DIR)
  .map((dir) => ({ dir, file: path.join(PAGES_DIR, dir, "page.tsx") }))
  .filter(({ file }) => existsSync(file))
  .map(({ dir, file }) => ({ dir, source: readFileSync(file, "utf8") }))
  .filter(({ source }) => source.includes("<DynamicCalcForm"));

// A loop over an empty list would pass having asserted nothing.
if (pages.length === 0) {
  throw new Error("patient-result-keys: no page renders DynamicCalcForm — the scan is broken");
}

// Hand-written forms name their namespace as a literal, either in the prop they
// pass to ResultPanel (keyed by tier) or in the result key of their own panel
// (keyed by tier or by category). A form the scan cannot read fails the run.
const NO_RESULT_TEXT = [
  "DynamicCalcForm.tsx", // covered page by page above
  "HarrisBenedictForm.tsx", // its patient panel shows calories
  "SuggestForm.tsx", // not a calculator
];
const handWritten = readdirSync(COMPONENTS_DIR)
  .filter((file) => file.endsWith("Form.tsx") && !NO_RESULT_TEXT.includes(file))
  .map((file) => {
    const source = readFileSync(path.join(COMPONENTS_DIR, file), "utf8");
    // Cha2ds2vascForm and HasBledForm only wrap DynamicCalcForm.
    const wrapped = source.match(/<DynamicCalcForm\s[^>]*?calcId="([^"]+)"/);
    if (wrapped) return { file, i18nKey: getCalc(wrapped[1]!)!.i18nKey, field: "tier" as const };
    const viaPanel = source.match(/i18nNamespace="(\w+)"/);
    if (viaPanel) return { file, i18nKey: viaPanel[1]!, field: "tier" as const };
    const own = source.match(/`(\w+)\.patient\.result_\$\{(?:\w+\.)?(tier|category)\}`/);
    if (!own) throw new Error(`patient-result-keys: no result key found in ${file}`);
    return { file, i18nKey: own[1]!, field: own[2] as "tier" | "category" };
  });

// Every tier interpret() returns across the score range, in 0.1 steps. Tiers
// may also depend on the inputs, so each radio option and checkbox is tried.
function reachableResults(calcId: string, field: "tier" | "category" = "tier"): string[] {
  const calc = getCalc(calcId)!;
  const meta = Object.entries((calc.fieldsMetadata ?? {}) as Record<string, FieldUIMetadata>);
  const defaults = Object.fromEntries(
    meta.map(([key, m]) => [
      key,
      m.defaultValue ?? (m.widget === "boolean" ? false : (m.options?.[0]?.value ?? m.min ?? 0)),
    ]),
  );
  const variants = [
    defaults,
    ...meta.flatMap(([key, m]) =>
      (m.widget === "boolean" ? [true] : (m.options ?? []).map((o) => o.value)).map((value) => ({
        ...defaults,
        [key]: value,
      })),
    ),
  ];
  const { min, max } = calc.scoreRange;
  const results = new Set<string>();
  for (const inputs of variants) {
    for (let i = Math.round(min * 10); i <= Math.round(max * 10); i++) {
      const result = calc.interpret(i / 10, inputs as never) as unknown as Record<string, string>;
      results.add(result[field]!);
    }
  }
  return [...results];
}

function missingTexts(i18nKey: string, results: string[]): string[] {
  return results.flatMap((result) =>
    Object.entries(LOCALES)
      .filter(([, messages]) => !messages[i18nKey]?.patient?.[`result_${result}`]?.trim())
      .map(([locale]) => `${locale}: ${i18nKey}.patient.result_${result}`),
  );
}

// ResultPanel reads <i18nKey>.patient.result_<tier> in patient mode. A key
// missing from all three locales passes the parity script and renders raw.
describe("patient result texts", () => {
  for (const { dir, source } of pages) {
    it(`${dir}: every reachable tier has a text in every locale`, () => {
      const calcId = source.match(/<DynamicCalcForm\s[^>]*?calcId="([^"]+)"/)?.[1];
      expect(calcId, "calcId is not a string literal").toBeDefined();
      const { i18nKey } = getCalc(calcId!)!;
      expect(missingTexts(i18nKey, reachableResults(calcId!))).toEqual([]);
    });
  }

  for (const { file, i18nKey, field } of handWritten) {
    it(`${file}: every reachable ${field} has a text in every locale`, () => {
      const calc = listCalcs().find((c) => c.i18nKey === i18nKey);
      expect(calc, `no calculator with i18nKey ${i18nKey}`).toBeDefined();
      expect(missingTexts(i18nKey, reachableResults(calc!.id, field))).toEqual([]);
    });
  }
});
