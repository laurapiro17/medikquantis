"use client";

import Script from "next/script";
import {
  flushUmamiQueue,
  UMAMI_DOMAINS,
  UMAMI_SRC,
  UMAMI_WEBSITE_ID,
} from "@/lib/analytics";
import { withoutSharedInputs } from "@/lib/share-link";

type Payload = { url?: string; referrer?: string };

declare global {
  interface Window {
    mqBeforeSend?: (type: string, payload: Payload) => Payload;
  }
}

// Umami records the full address, and a shared link carries the calculator
// inputs in it. The script calls this, by name, on everything it sends.
if (typeof window !== "undefined") {
  window.mqBeforeSend = (_type, payload) => ({
    ...payload,
    ...(payload.url && { url: withoutSharedInputs(payload.url) }),
    ...(payload.referrer && { referrer: withoutSharedInputs(payload.referrer) }),
  });
}

// The Umami <Script>, in a client component so it can take `onLoad` (the root
// layout is a server component, and handlers can't cross that boundary).
// `onLoad` sends the events `track()` queued before the script had loaded.
export function UmamiScript() {
  return (
    <Script
      src={UMAMI_SRC}
      data-website-id={UMAMI_WEBSITE_ID}
      data-domains={UMAMI_DOMAINS}
      data-before-send="mqBeforeSend"
      data-do-not-track="true"
      strategy="afterInteractive"
      onLoad={flushUmamiQueue}
    />
  );
}
