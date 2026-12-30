import { setRequestLocale, getTranslations } from "next-intl/server";
import { dukeTreadmill } from "@medcalc/calculators";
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
  return buildCalcMetadata("duke-treadmill", props.params);
}

export default async function DukeTreadmillPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="duke-treadmill" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("dukeTreadmill.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("dukeTreadmill.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["duke-treadmill"]}>
        <DynamicCalcForm calcId="duke-treadmill" />
      </CalcMessages>

      <CalcContent id="duke-treadmill" locale={locale} />

      <CalcByline locale={locale} />

      <CalcReferences
        references={dukeTreadmill.calculator.references}
        label={t("common.references")}
      />
    </div>
  );
}
