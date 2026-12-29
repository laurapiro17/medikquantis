import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { ascvd, curb65, gcs } from "@medcalc/calculators";
import { ResultPanel } from "@/components/ResultPanel";
import en from "../messages/en.json";

const CALCS = { ascvd, curb65, gcs };

type Tier = "low" | "moderate" | "high";

function markerPosition(score: number, tier: Tier, i18nNamespace: string) {
  const html = renderToStaticMarkup(
    <NextIntlClientProvider
      locale="en"
      messages={en as unknown as AbstractIntlMessages}
      timeZone="UTC"
    >
      <ResultPanel
        mode="clinician"
        score={score}
        tier={tier}
        recommendation=""
        evidenceGrade="A"
        i18nNamespace={i18nNamespace}
      />
    </NextIntlClientProvider>,
  );
  return Number(html.match(/left:([\d.]+)%/)![1]);
}

const THIRDS: Record<Tier, [number, number]> = {
  low: [0, 100 / 3],
  moderate: [100 / 3, 200 / 3],
  high: [200 / 3, 100],
};

describe("risk meter marker lands in the third of its tier", () => {
  it.each([
    // Inverted scale: a low Glasgow Coma Scale is the bad end.
    ["gcs", 15, "low"],
    ["gcs", 9, "moderate"],
    ["gcs", 3, "high"],
    // Percentage: clinically high values are still small next to 100.
    ["ascvd", 4, "low"],
    ["ascvd", 10, "moderate"],
    ["ascvd", 20, "high"],
    // Ordinary ascending score.
    ["curb65", 0, "low"],
    ["curb65", 2, "moderate"],
    ["curb65", 5, "high"],
  ] as const)("%s score %d is %s", (id, score, expected) => {
    const { tier } = CALCS[id].interpret(score);
    expect(tier).toBe(expected);

    const [from, to] = THIRDS[tier];
    const position = markerPosition(score, tier, id);
    expect(position).toBeGreaterThan(from);
    expect(position).toBeLessThan(to);
  });
});
