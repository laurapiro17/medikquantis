// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { DynamicCalcForm } from "@/components/DynamicCalcForm";
import { UmamiScript } from "@/components/UmamiScript";
import en from "../messages/en.json";

/**
 * A shared link carries the calculator inputs. They must reach neither the
 * server (so they travel after `#`, which browsers never send) nor analytics.
 */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const encode = (inputs: object) => btoa(JSON.stringify(inputs)).replace(/=+$/, "");
const umamiTrack = vi.fn();
const writeText = vi.fn(async (_text: string) => {});
let root: Root;
let container: HTMLDivElement;

async function open(path: string, ui: ReactNode) {
  window.history.replaceState(null, "", path);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
      <NextIntlClientProvider
        locale="en"
        messages={en as unknown as AbstractIntlMessages}
        timeZone="UTC"
      >
        {ui}
      </NextIntlClientProvider>,
    );
  });
}

const age = () => container.querySelector<HTMLInputElement>('input[type="number"]')!.value;

async function copyLink(): Promise<URL> {
  const button = [...container.querySelectorAll("button")].find(
    (b) => b.textContent === en.common.share_copy,
  )!;
  await act(async () => button.click());
  return new URL(writeText.mock.calls.at(-1)![0]);
}

beforeEach(() => {
  umamiTrack.mockClear();
  writeText.mockClear();
  window.umami = { track: umamiTrack };
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("shared links", () => {
  it("copies the inputs after the #, out of the request", async () => {
    await open("/en/copy?utm_source=x", <DynamicCalcForm calcId="cha2ds2vasc" />);
    const url = await copyLink();
    expect(url.search).toBe("?utm_source=x");
    expect(url.hash).toMatch(/^#p=[\w-]+$/);
  });

  it("turns an old ?p= link into a # one when it is copied again", async () => {
    await open(`/en/recopy?p=${encode({ age: 81 })}`, <DynamicCalcForm calcId="cha2ds2vasc" />);
    const url = await copyLink();
    expect(url.search).toBe("");
    expect(url.hash).toMatch(/^#p=/);
  });

  it("fills the form from a copied link and counts it as a permalink", async () => {
    await open(`/en/hash#p=${encode({ age: 81 })}`, <DynamicCalcForm calcId="cha2ds2vasc" />);
    expect(age()).toBe("81");
    expect(umamiTrack).toHaveBeenCalledWith(
      "calc_computed",
      expect.objectContaining({ source: "permalink" }),
    );
  });

  it("still fills the form from an old ?p= link", async () => {
    await open(`/en/old?p=${encode({ age: 82 })}`, <DynamicCalcForm calcId="cha2ds2vasc" />);
    expect(age()).toBe("82");
  });

  // Only the part after # differs, so the browser does not reload the page.
  it("loads a second shared case opened on the same page", async () => {
    await open(`/en/second#p=${encode({ age: 81 })}`, <DynamicCalcForm calcId="cha2ds2vasc" />);
    await act(async () => {
      window.history.replaceState(null, "", `#p=${encode({ age: 45 })}`);
      window.dispatchEvent(new Event("hashchange"));
    });
    expect(age()).toBe("45");
  });
});

describe("what Umami receives", () => {
  type Send = (type: string, payload: object) => { url: string; referrer: string };

  async function umamiScript() {
    await open("/en/umami", <UmamiScript />);
    return document.querySelector<HTMLScriptElement>("script[data-website-id]")!;
  }

  it("has the inputs removed from the page and the referrer, and nothing else", async () => {
    const name = (await umamiScript()).getAttribute("data-before-send") ?? "";
    const beforeSend = (window as unknown as Record<string, Send>)[name]!;
    expect(beforeSend).toBeTypeOf("function");

    const site = "https://medikquantis.me";
    expect(
      beforeSend("event", {
        website: "id",
        url: `${site}/es/cage?p=abc&utm_source=x`,
        referrer: "/es/phq9?p=abc",
      }),
    ).toEqual({ website: "id", url: `${site}/es/cage?utm_source=x`, referrer: "/es/phq9" });
    expect(beforeSend("event", { url: `${site}/es/cage#p=abc`, referrer: "" })).toEqual({
      url: `${site}/es/cage`,
      referrer: "",
    });
    const plain = { url: `${site}/es?q=a%20b#catalog`, referrer: "https://www.google.com/" };
    expect(beforeSend("event", plain)).toEqual(plain);
  });

  it("is nothing when the browser asks not to be tracked", async () => {
    expect((await umamiScript()).getAttribute("data-do-not-track")).toBe("true");
  });
});
