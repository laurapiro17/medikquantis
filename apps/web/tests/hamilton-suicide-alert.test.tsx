// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DynamicCalcForm } from "@/components/DynamicCalcForm";
import ca from "../messages/ca.json";
import en from "../messages/en.json";
import es from "../messages/es.json";

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

async function open(inputs: Record<string, string>) {
  window.history.replaceState(null, "", `/en/hamilton-depression?p=${btoa(JSON.stringify(inputs))}`);
  await act(async () =>
    root.render(
      <NextIntlClientProvider locale="en" messages={en as unknown as AbstractIntlMessages} timeZone="UTC">
        <DynamicCalcForm calcId="hamilton-depression" />
      </NextIntlClientProvider>,
    ),
  );
}

const alert = () => host.querySelector('[role="alert"]')?.textContent;

it("stays quiet when the suicide item is 0", async () => {
  await open({ depressedMood: "4" });
  expect(alert()).toBeUndefined();
});

// Total 1 reads as "no depression", which is why the item needs its own alert.
it("warns on any positive suicide item, worded for whoever is reading", async () => {
  await open({ suicide: "1" });
  const texts = en.hamiltonDepression as unknown as {
    suicide_alert: string;
    patient: { suicide_alert: string };
  };
  expect(texts.suicide_alert).toBeTruthy();
  expect(alert()).toBe(texts.suicide_alert);

  const patient = host.querySelectorAll<HTMLButtonElement>('[role="radiogroup"] button[role="radio"]')[1]!;
  await act(async () => patient.click());

  expect(alert()).toBe(texts.patient.suicide_alert);
});

it.each([ca, es])("has both alert texts in every language", (messages) => {
  const texts = messages.hamiltonDepression as unknown as {
    suicide_alert?: string;
    patient: { suicide_alert?: string };
  };
  expect(texts.suicide_alert).toBeTruthy();
  expect(texts.patient.suicide_alert).toContain("024");
});

// "Mild / moderate / severe" leaves two raters free to score the same answer differently.
it.each([ca, en, es])("describes what each suicide score means", (messages) => {
  const f = messages.hamiltonDepression.fields;
  expect(f.suicide_2).not.toBe(f.depressedMood_2);
  expect(f.suicide_3).not.toBe(f.depressedMood_3);
});
