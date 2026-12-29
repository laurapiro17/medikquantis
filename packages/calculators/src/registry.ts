import type { CalcDefinition } from "./types";

import { calculator as cha2ds2vasc } from "./cha2ds2vasc";
import { calculator as cha2ds2va } from "./cha2ds2va";
import { calculator as hasbled } from "./hasbled";
import { calculator as orbit } from "./orbit";
import { calculator as ehra } from "./ehra";
import { calculator as heart } from "./heart";
import { calculator as grace } from "./grace";
import { calculator as timi } from "./timi";
import { calculator as nyha } from "./nyha";
import { calculator as ckdEpi2021 } from "./ckd-epi-2021";
import { calculator as wellsPe } from "./wells-pe";
import { calculator as meld3 } from "./meld-3";
import { calculator as perc } from "./perc";
import { calculator as qsofa } from "./qsofa";
import { calculator as curb65 } from "./curb65";
import { calculator as gcs } from "./gcs";
import { calculator as centor } from "./centor";
import { calculator as calciumCorrected } from "./calcium-corrected";
import { calculator as sodiumCorrected } from "./sodium-corrected";
import { calculator as harrisBenedict } from "./harris-benedict";
import { calculator as psaDensity } from "./psa-density";
import { calculator as charlson } from "./charlson";
import { calculator as alvarado } from "./alvarado";
import { calculator as lrinec } from "./lrinec";
import { calculator as pittBacteremia } from "./pitt-bacteremia";
import { calculator as rcri } from "./rcri";
import { calculator as norton } from "./norton";
import { calculator as braden } from "./braden";
import { calculator as barthel } from "./barthel";
import { calculator as findrisc } from "./findrisc";
import { calculator as ipss } from "./ipss";
import { calculator as basdai } from "./basdai";
import { calculator as das28 } from "./das28";
import { calculator as pasi } from "./pasi";
import { calculator as scorad } from "./scorad";
import { calculator as dukeEndocarditis } from "./duke-endocarditis";
import { calculator as hinchey } from "./hinchey";
import { calculator as anionGap } from "./anion-gap";
import { calculator as fena } from "./fena";
import { calculator as asaPs } from "./asa-ps";
import { calculator as caprini } from "./caprini";
import { calculator as wellsDvt } from "./wells-dvt";
import { calculator as childPugh } from "./child-pugh";
import { calculator as glasgowBlatchford } from "./glasgow-blatchford";
import { calculator as score2 } from "./score2";
import { calculator as ascvd } from "./ascvd";
import { calculator as sofa } from "./sofa";
import { calculator as apache2 } from "./apache2";
import { calculator as nihss } from "./nihss";
import { calculator as apgar } from "./apgar";
import { calculator as bsaMosteller } from "./bsa-mosteller";
import { calculator as cockcroftGault } from "./cockcroft-gault";
import { calculator as bmi } from "./bmi";
import { calculator as bmiBsaIbw } from "./bmi-bsa-ibw";
import { calculator as freeWaterDeficit } from "./free-water-deficit";
import { calculator as homaIr } from "./homa-ir";
import { calculator as phq9 } from "./phq-9";
import { calculator as ybocs } from "./y-bocs";
import { calculator as gad7 } from "./gad-7";
import { calculator as ciwaAr } from "./ciwa-ar";
import { calculator as cows } from "./cows";
import { calculator as sadPersons } from "./sad-persons";
import { calculator as ipi } from "./ipi";
import { calculator as rai } from "./rai";
import { calculator as plasmic } from "./plasmic";
import { calculator as iss } from "./iss";
import { calculator as rIss } from "./r-iss";
import { calculator as isthDic } from "./isth-dic";
import { calculator as fourTsHit } from "./4ts-hit";
import { calculator as khorana } from "./khorana";
import { calculator as binet } from "./binet";
import { calculator as stopBang } from "./stop-bang";
import { calculator as epworth } from "./epworth";
import { calculator as snot22 } from "./snot-22";
import { calculator as euroscoreIi } from "./euroscore-ii";
import { calculator as ipssM } from "./ipss-m";
import { calculator as goldAbe } from "./gold-abe";
import { calculator as psi } from "./psi";
import { calculator as pesi } from "./pesi";
import { calculator as spesi } from "./spesi";
import { calculator as mmrcDyspnea } from "./mmrc-dyspnea";
import { calculator as ipssRMds } from "./ipss-r-mds";
import { calculator as killip } from "./killip";
import { calculator as auditC } from "./audit-c";
import { calculator as hcmRiskScd } from "./hcm-risk-scd";
import { calculator as dukeTreadmill } from "./duke-treadmill";
import { calculator as sgarbossaSmith } from "./sgarbossa-smith";
import { calculator as ankleBrachialIndex } from "./ankle-brachial-index";
import { calculator as lightCriteria } from "./light-criteria";
import { calculator as severeCap } from "./severe-cap";
import { calculator as bode } from "./bode";
import { calculator as faced } from "./faced";
import { calculator as flipi } from "./flipi";
import { calculator as cllIpi } from "./cll-ipi";
import { calculator as ipsetThrombosis } from "./ipset-thrombosis";
import { calculator as slimCrab } from "./slim-crab";
import { calculator as audit } from "./audit";
import { calculator as caineWernicke } from "./caine-wernicke";
import { calculator as triScore } from "./tri-score";
import { calculator as sgarbossa } from "./sgarbossa";
import { calculator as ccsAngina } from "./ccs-angina";
import { calculator as bsi } from "./bsi";
import { calculator as mipi } from "./mipi";
import { calculator as mipss70 } from "./mipss70";
import { calculator as iceScore } from "./ice-score";
import { calculator as chrs } from "./chrs";
import { calculator as aplasticAnemiaSeverity } from "./aplastic-anemia-severity";
import { calculator as sydneyAps } from "./sydney-aps";
import { calculator as cage } from "./cage";
import { calculator as hamiltonDepression } from "./hamilton-depression";

// `any` here is intentional: CalcDefinition is contravariant in its Schema
// generic (the formula/interpret functions accept inputs typed by Schema),
// so the precise per-calc schemas are not assignable to a narrower base
// type. Runtime safety is preserved by Zod's safeParse at the API boundary.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyCalc = CalcDefinition<any>;

const registry: Record<string, AnyCalc> = {
  cha2ds2vasc,
  cha2ds2va,
  hasbled,
  orbit,
  ehra,
  heart,
  grace,
  timi,
  nyha,
  "ckd-epi-2021": ckdEpi2021,
  "wells-pe": wellsPe,
  "meld-3": meld3,
  perc,
  qsofa,
  "curb-65": curb65,
  gcs,
  centor,
  "calcium-corrected": calciumCorrected,
  "sodium-corrected": sodiumCorrected,
  "harris-benedict": harrisBenedict,
  "psa-density": psaDensity,
  charlson,
  alvarado,
  lrinec,
  "pitt-bacteremia": pittBacteremia,
  rcri,
  norton,
  braden,
  barthel,
  findrisc,
  ipss,
  basdai,
  das28,
  pasi,
  scorad,
  "duke-endocarditis": dukeEndocarditis,
  hinchey,
  "anion-gap": anionGap,
  fena,
  "asa-ps": asaPs,
  caprini,
  "wells-dvt": wellsDvt,
  "child-pugh": childPugh,
  "glasgow-blatchford": glasgowBlatchford,
  score2,
  ascvd,
  sofa,
  "apache-2": apache2,
  nihss,
  apgar,
  "bsa-mosteller": bsaMosteller,
  "cockcroft-gault": cockcroftGault,
  bmi,
  "bmi-bsa-ibw": bmiBsaIbw,
  "free-water-deficit": freeWaterDeficit,
  "homa-ir": homaIr,
  "phq-9": phq9,
  "y-bocs": ybocs,
  "gad-7": gad7,
  "ciwa-ar": ciwaAr,
  cows,
  "sad-persons": sadPersons,
  ipi,
  rai,
  plasmic,
  iss,
  "r-iss": rIss,
  "isth-dic": isthDic,
  "4ts-hit": fourTsHit,
  khorana,
  binet,
  "stop-bang": stopBang,
  epworth,
  "snot-22": snot22,
  "euroscore-ii": euroscoreIi,
  "ipss-m": ipssM,
  "gold-abe": goldAbe,
  psi,
  pesi,
  spesi,
  "mmrc-dyspnea": mmrcDyspnea,
  "ipss-r-mds": ipssRMds,
  killip,
  "audit-c": auditC,
  "hcm-risk-scd": hcmRiskScd,
  "duke-treadmill": dukeTreadmill,
  "sgarbossa-smith": sgarbossaSmith,
  "ankle-brachial-index": ankleBrachialIndex,
  "light-criteria": lightCriteria,
  "severe-cap": severeCap,
  bode,
  faced,
  flipi,
  "cll-ipi": cllIpi,
  "ipset-thrombosis": ipsetThrombosis,
  "slim-crab": slimCrab,
  audit,
  "caine-wernicke": caineWernicke,
  "tri-score": triScore,
  sgarbossa,
  "ccs-angina": ccsAngina,
  bsi,
  mipi,
  mipss70,
  "ice-score": iceScore,
  chrs,
  "aplastic-anemia-severity": aplasticAnemiaSeverity,
  "sydney-aps": sydneyAps,
  cage,
  "hamilton-depression": hamiltonDepression,
};

export function getCalc(id: string): AnyCalc | undefined {
  return registry[id];
}

export function listCalcs(): AnyCalc[] {
  return Object.values(registry);
}

export function listCalcIds(): string[] {
  return Object.keys(registry);
}
