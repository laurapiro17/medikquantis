import { setRequestLocale, getTranslations } from "next-intl/server";
import { caineWernicke } from "@medcalc/calculators";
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
  return buildCalcMetadata("caine-wernicke", props.params);
}

export default async function CaineWernickePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="caine-wernicke" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("caineWernicke.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("caineWernicke.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["caine-wernicke"]}>
        <DynamicCalcForm calcId="caine-wernicke" />
      </CalcMessages>

      <CalcContent id="caine-wernicke" locale={locale} />

      <CalcByline locale={locale} />

      <CalcReferences
        references={caineWernicke.calculator.references}
        label={t("common.references")}
      />
    </div>
  );
}
