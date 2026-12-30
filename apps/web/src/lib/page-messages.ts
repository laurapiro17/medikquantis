import type { AbstractIntlMessages } from "next-intl";
import { getCalc, listCalcs } from "@medcalc/calculators";

// Client components only see the messages handed to NextIntlClientProvider, and
// whatever is handed over is embedded in the HTML of the page. Sending the whole
// catalogue made every page weigh ~585 KB.

/**
 * Messages for every page: all the namespaces, but only what the sidebar, the
 * command palette and the catalogue search read from each calculator.
 */
export function sharedMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  const shared = { ...messages };
  for (const { i18nKey } of listCalcs()) {
    const { title, subtitle, content } = messages[i18nKey] as Record<string, AbstractIntlMessages>;
    shared[i18nKey] = { title: title!, subtitle: subtitle!, content: { overview: content!.overview! } };
  }
  return shared;
}

/**
 * Messages for the forms of the given calculators. The long-form `content` is
 * left out: CalcContent renders it on the server. `extra` names other
 * namespaces the component reads.
 */
export function calcMessages(
  messages: AbstractIntlMessages,
  ids: readonly string[],
  extra: readonly string[] = [],
): AbstractIntlMessages {
  const scoped: AbstractIntlMessages = { common: messages.common! };
  for (const id of ids) {
    const { i18nKey } = getCalc(id)!;
    const { content: _content, ...own } = messages[i18nKey] as AbstractIntlMessages;
    scoped[i18nKey] = own;
  }
  for (const namespace of extra) scoped[namespace] = messages[namespace]!;
  return scoped;
}
