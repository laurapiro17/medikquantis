import { setRequestLocale, getTranslations } from "next-intl/server";
import { ankleBrachialIndex } from "@medcalc/calculators";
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
  return buildCalcMetadata("ankle-brachial-index", props.params);
}

export default async function AnkleBrachialIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="ankle-brachial-index" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("ankleBrachialIndex.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("ankleBrachialIndex.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["ankle-brachial-index"]}>
        <DynamicCalcForm calcId="ankle-brachial-index" />
      </CalcMessages>

      <CalcContent id="ankle-brachial-index" locale={locale} />

      <CalcByline locale={locale} />

      <CalcReferences
        references={ankleBrachialIndex.calculator.references}
        label={t("common.references")}
      />
    </div>
  );
}
