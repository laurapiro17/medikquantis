import { setRequestLocale, getTranslations } from "next-intl/server";
import { freeWaterDeficit } from "@medcalc/calculators";
import { DynamicCalcForm } from "@/components/DynamicCalcForm";
import { CalcMessages } from "@/components/CalcMessages";
import { buildCalcMetadata } from "@/lib/calc-metadata";
import { CalcJsonLd } from "@/components/CalcJsonLd";
import { CalcContent } from "@/components/CalcContent";
import { CalcByline } from "@/components/CalcByline";

export function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}) {
  return buildCalcMetadata("free-water-deficit", props.params);
}

export default async function FreeWaterDeficitPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="space-y-8">
      <CalcJsonLd id="free-water-deficit" locale={locale} />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("freeWaterDeficit.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t("freeWaterDeficit.subtitle")}
        </h1>
      </div>

      <CalcMessages ids={["free-water-deficit"]}>
        <DynamicCalcForm
          calcId="free-water-deficit"
          customDefaults={{
            weightKg: 70,
            currentSodiumMEqL: 155,
            targetSodiumMEqL: 140,
            sex: "male",
            ageCategory: "adult",
          }}
        />
      </CalcMessages>

      <CalcContent id="free-water-deficit" locale={locale} />

      <CalcByline locale={locale} />

      <details className="glass-panel p-4 text-sm text-slate-600 dark:text-slate-300">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 dark:text-slate-400">
          {t("common.references")}
        </summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {freeWaterDeficit.calculator.references.map((r) => (
            <li key={r.pmid}>
              {r.citation}{" "}
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`}
                target="_blank"
                rel="noreferrer"
                className="text-trust-600 underline dark:text-neon"
              >
                PMID:{r.pmid}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
