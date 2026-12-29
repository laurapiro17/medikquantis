// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SadPersonsForm } from "@/components/SadPersonsForm";
import en from "../messages/en.json";

let root: Root;
let host: HTMLDivElement;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // Five risk factors: score 5, the lowest that raises the alert.
  const inputs = { sex: "1", age: "1", depression: "1", previousAttempt: "1", ethanolUse: "1" };
  window.history.replaceState(null, "", `/en/sad-persons?p=${btoa(JSON.stringify(inputs))}`);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () =>
    root.render(
      <NextIntlClientProvider locale="en" messages={en as unknown as AbstractIntlMessages} timeZone="UTC">
        <SadPersonsForm />
      </NextIntlClientProvider>,
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

// The alert is written for clinicians; patients get patient.result_high instead.
it("shows the clinical alert to clinicians only", async () => {
  expect(host.textContent).toContain(en.sadPersons.risk_alert);

  const patient = host.querySelectorAll<HTMLButtonElement>('[role="radiogroup"] button[role="radio"]')[1]!;
  await act(async () => patient.click());

  expect(host.textContent).toContain(en.sadPersons.patient.result_high);
  expect(host.textContent).not.toContain(en.sadPersons.risk_alert);
});
