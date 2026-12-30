"use client";

import { useEffect, useState } from "react";
import { markCalcUsed } from "@/lib/calc-usage";
import { sharedParam } from "@/lib/share-link";

/**
 * Read the shared `#p=` inputs (base64url-encoded JSON, see lib/share-link) at
 * mount and return the decoded payload. Runs as a post-mount effect (not in the initial render)
 * so that SSR markup never disagrees with the first client render — the same
 * default form state is rendered on both sides, then this hook fires and
 * the form opts to hydrate from the URL.
 *
 * Returns null when the URL has no `p`, or when decoding fails. Forms
 * should observe the returned value with their own effect and update their
 * state + submitted flag accordingly.
 */
export function useUrlInputs(): Record<string, unknown> | null {
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    const read = () => {
      const p = sharedParam();
      if (!p) return;
      try {
        const padded = p.replace(/-/g, "+").replace(/_/g, "/");
        const json = atob(padded);
        const parsed = JSON.parse(json);
        if (parsed && typeof parsed === "object") {
          setData(parsed as Record<string, unknown>);
        }
      } catch {
        // Malformed payload — ignore, form stays at defaults.
      }
    };
    read();
    // Another shared case for the page already open changes only the hash, and
    // the browser does not reload for that.
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // A shared case counts as a use of the calculator (lib/calc-usage). Marked
  // when the form receives it, not at decode time: StrictMode re-runs mount
  // effects, and ShareActions would report while the defaults are on screen.
  useEffect(() => {
    if (data) markCalcUsed();
  }, [data]);

  return data;
}
