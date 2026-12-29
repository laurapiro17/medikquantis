// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Phq9Form } from "@/components/Phq9Form";
import en from "../messages/en.json";

let root: Root;
let host: HTMLDivElement;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // Item 9 alone: total 1, so the result text says symptoms are minimal.
  window.history.replaceState(null, "", `/en/phq9?p=${btoa(JSON.stringify({ q9: "1" }))}`);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () =>
    root.render(
      <NextIntlClientProvider locale="en" messages={en as unknown as AbstractIntlMessages} timeZone="UTC">
        <Phq9Form />
      </NextIntlClientProvider>,
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

// A positive item 9 always raises an alert; only its wording depends on the mode.
it("words the item 9 alert for whoever is reading", async () => {
  const alert = () => host.querySelector('[role="alert"]')?.textContent;
  expect(alert()).toBe(en.phq9.suicide_alert);

  const patient = host.querySelectorAll<HTMLButtonElement>('[role="radiogroup"] button[role="radio"]')[1]!;
  await act(async () => patient.click());

  expect(alert()).toBe(en.phq9.patient.suicide_alert);
  expect(alert()).not.toBe(en.phq9.suicide_alert);
});
