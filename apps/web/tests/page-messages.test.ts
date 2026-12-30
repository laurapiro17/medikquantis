import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getCalc, listCalcs } from "@medcalc/calculators";
import es from "../messages/es.json";
import { calcMessages, sharedMessages } from "../src/lib/page-messages";

const APP = path.resolve(__dirname, "../src/app/[locale]");
const COMPONENTS = path.resolve(__dirname, "../src/components");
const messages = es as Record<string, any>;
const calcKeys = new Set(listCalcs().map((c) => c.i18nKey as string));

describe("sharedMessages", () => {
  const shared = sharedMessages(messages) as Record<string, any>;

  it("keeps what the sidebar, the palette and the catalogue read", () => {
    for (const { i18nKey } of listCalcs()) {
      expect(shared[i18nKey]).toEqual({
        title: messages[i18nKey].title,
        subtitle: messages[i18nKey].subtitle,
        content: { overview: messages[i18nKey].content.overview },
      });
    }
  });

  it("keeps every namespace that is not a calculator", () => {
    for (const key of Object.keys(messages)) {
      if (!calcKeys.has(key)) expect(shared[key]).toEqual(messages[key]);
    }
  });
});

describe("calcMessages", () => {
  it("returns the calculator's own texts and common, without the long-form content", () => {
    const { content, ...cage } = messages.cage;
    expect(content).toBeDefined();
    expect(calcMessages(messages, ["cage"])).toEqual({ common: messages.common, cage });
  });
});

// A form outside CalcMessages, or one that reads another calculator's texts,
// renders raw keys instead of labels.
describe("every form gets the texts it reads", () => {
  const pages = fs
    .readdirSync(APP, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith("page.tsx"))
    .map((f) => ({ file: f, source: fs.readFileSync(path.join(APP, f), "utf8") }))
    .filter(({ source }) => /<(\w+Form|SmartLaunch)\b/.test(source) && !source.includes("<SuggestForm"));

  it("finds a page for every calculator", () => {
    expect(pages.length).toBeGreaterThanOrEqual(listCalcs().length);
  });

  it.each(pages)("$file", ({ source }) => {
    const wrapped = [...source.matchAll(/<CalcMessages ids=\{(\[[^\]]*\])\}(?: extra=\{(\[[^\]]*\])\})?>([\s\S]*?)<\/CalcMessages>/g)];
    const rendered = /<(\w+Form|SmartLaunch)\b/g;
    const inside = wrapped.flatMap(([, ids, extra, body]) =>
      [...body!.matchAll(rendered)].map(([, name]) => ({
        name: name!,
        ids: JSON.parse(ids!) as string[],
        extra: JSON.parse(extra ?? "[]") as string[],
      })),
    );
    expect(inside).toHaveLength([...source.matchAll(rendered)].length);

    for (const { name, ids, extra } of inside) {
      const allowed = new Set(["common", ...extra, ...ids.map((id) => getCalc(id)!.i18nKey as string)]);
      const code = fs.readFileSync(path.join(COMPONENTS, `${name}.tsx`), "utf8");
      const read = [...code.matchAll(/["`]([a-zA-Z0-9]+)\.[a-zA-Z_$]/g)]
        .map(([, ns]) => ns!)
        .filter((ns) => ns in messages);
      const used = [...code.matchAll(/calcId="([^"]+)"/g)].map(([, id]) => getCalc(id!)!.i18nKey as string);
      // DynamicCalcForm has a branch for Hamilton only.
      const foreign = [...read, ...used].filter(
        (ns) => !allowed.has(ns) && !(name === "DynamicCalcForm" && ns === "hamiltonDepression"),
      );
      expect(foreign).toEqual([]);
    }
    for (const [, id] of source.matchAll(/calcId="([^"]+)"/g)) {
      expect(inside.some(({ ids }) => ids.includes(id!))).toBe(true);
    }
  });
});
