import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getCalc, type FieldUIMetadata } from "@medcalc/calculators";
import ca from "../messages/ca.json";
import es from "../messages/es.json";
import en from "../messages/en.json";

const LOCALES = { ca, es, en } as Record<string, Record<string, any>>;
const PAGES_DIR = path.resolve(__dirname, "../src/app/[locale]");

const pages = readdirSync(PAGES_DIR)
  .map((dir) => ({ dir, file: path.join(PAGES_DIR, dir, "page.tsx") }))
  .filter(({ file }) => existsSync(file))
  .map(({ dir, file }) => ({ dir, source: readFileSync(file, "utf8") }))
  .filter(({ source }) => source.includes("<DynamicCalcForm"));

// A loop over an empty list would pass having asserted nothing.
if (pages.length === 0) {
  throw new Error("patient-result-keys: no page renders DynamicCalcForm — the scan is broken");
}

// Every tier interpret() returns across the score range, in 0.1 steps. Tiers
// may also depend on the inputs, so each radio option and checkbox is tried.
function reachableTiers(calcId: string): string[] {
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
  const tiers = new Set<string>();
  for (const inputs of variants) {
    for (let i = Math.round(min * 10); i <= Math.round(max * 10); i++) {
      tiers.add(calc.interpret(i / 10, inputs as never).tier);
    }
  }
  return [...tiers];
}

// ResultPanel reads <i18nKey>.patient.result_<tier> in patient mode. A key
// missing from all three locales passes the parity script and renders raw.
describe("patient result texts", () => {
  for (const { dir, source } of pages) {
    it(`${dir}: every reachable tier has a text in every locale`, () => {
      const calcId = source.match(/<DynamicCalcForm\s[^>]*?calcId="([^"]+)"/)?.[1];
      expect(calcId, "calcId is not a string literal").toBeDefined();
      const { i18nKey } = getCalc(calcId!)!;
      const missing = reachableTiers(calcId!).flatMap((tier) =>
        Object.entries(LOCALES)
          .filter(([, messages]) => !messages[i18nKey]?.patient?.[`result_${tier}`]?.trim())
          .map(([locale]) => `${locale}: ${i18nKey}.patient.result_${tier}`),
      );
      expect(missing).toEqual([]);
    });
  }
});
