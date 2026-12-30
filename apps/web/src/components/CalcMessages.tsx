import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { calcMessages } from "@/lib/page-messages";

/** Gives the forms inside it the texts of their calculators. */
export async function CalcMessages({
  ids,
  extra,
  children,
}: {
  ids: readonly string[];
  extra?: readonly string[];
  children: ReactNode;
}) {
  return (
    <NextIntlClientProvider messages={calcMessages(await getMessages(), ids, extra)}>
      {children}
    </NextIntlClientProvider>
  );
}
