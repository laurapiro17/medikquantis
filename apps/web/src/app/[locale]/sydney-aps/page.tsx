import { setRequestLocale, getTranslations } from "next-intl/server";
import { sydneyAps } from "@medcalc/calculators";
import { DynamicCalcForm } from "@/components/DynamicCalcForm";
import { CalcMessages } from "@/components/CalcMessages";
import { buildCalcMetadata } from "@/lib/calc-metadata";
import { CalcJsonLd } from "@/components/CalcJsonLd";
import { CalcContent } from "@/components/CalcContent";
import { CalcByline } from "@/components/CalcByline";
import { CalcReferences } from "@/components/CalcReferences";

export function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}) {
  return buildCalcMetadata("sydney-aps", props.params);
}

export default async function SydneyApsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="sydney-aps" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("sydneyAps.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("sydneyAps.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["sydney-aps"]}>
        <DynamicCalcForm calcId="sydney-aps" />
      </CalcMessages>

      <CalcContent id="sydney-aps" locale={locale} />

      <CalcByline locale={locale} />

      <CalcReferences
        references={sydneyAps.calculator.references}
        label={t("common.references")}
      />
    </div>
  );
}
