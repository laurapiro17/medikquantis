import { setRequestLocale, getTranslations } from "next-intl/server";
import { auditC } from "@medcalc/calculators";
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
  return buildCalcMetadata("audit-c", props.params);
}

export default async function AuditCPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="audit-c" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("auditC.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("auditC.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["audit-c"]}>
        <DynamicCalcForm calcId="audit-c" />
      </CalcMessages>

      <CalcContent id="audit-c" locale={locale} />

      <CalcByline locale={locale} />

      <CalcReferences
        references={auditC.calculator.references}
        label={t("common.references")}
      />
    </div>
  );
}
