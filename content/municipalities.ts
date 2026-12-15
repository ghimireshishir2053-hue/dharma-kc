import type { Municipality } from "@/lib/types";

// Population figures are from Nepal's 2021 National Population and Housing
// Census, cross-checked against citypopulation.de (which cites the same
// census) — see https://citypopulation.de/en/nepal/mun/admin/37__lamjung/.
// Area and ward counts were re-checked in December 2026 against
// edusanjal.com/local-level/<palika> and each palika's Wikipedia page.
// Ward counts also set the highest ward the public forms accept.

// Published 2021 census total for the district. The eight figures below add up
// to 154,330: the census table lists both, so don't compute this one.
export const DISTRICT_POP = 155852;

export const MUNICIPALITIES: Municipality[] = [
  { id: "besisahar", ne: "बेसीशहर नगरपालिका", en: "Besisahar Municipality", type: "नगरपालिका", typeEn: "Municipality", hq: true,
    pop: 38232, areaKm2: 127.64, wards: 11 },
  { id: "sundarbazar", ne: "सुन्दरबजार नगरपालिका", en: "Sundarbazar Municipality", type: "नगरपालिका", typeEn: "Municipality",
    pop: 27043, areaKm2: 72.05, wards: 11 },
  { id: "madhyanepal", ne: "मध्यनेपाल नगरपालिका", en: "Madhya Nepal Municipality", type: "नगरपालिका", typeEn: "Municipality",
    pop: 21971, areaKm2: 113.86, wards: 10 },
  { id: "rainas", ne: "राइनास नगरपालिका", en: "Rainas Municipality", type: "नगरपालिका", typeEn: "Municipality",
    pop: 17402, areaKm2: 71.97, wards: 10 },
  { id: "marsyangdi", ne: "मर्स्याङ्दी गाउँपालिका", en: "Marsyangdi Rural Municipality", type: "गाउँपालिका", typeEn: "Rural Municipality",
    pop: 17080, areaKm2: 597.25, wards: 9 },
  { id: "dordi", ne: "दोर्दी गाउँपालिका", en: "Dordi Rural Municipality", type: "गाउँपालिका", typeEn: "Rural Municipality",
    pop: 16050, areaKm2: 350.93, wards: 9 },
  { id: "dudhpokhari", ne: "दूधपोखरी गाउँपालिका", en: "Dudhpokhari Rural Municipality", type: "गाउँपालिका", typeEn: "Rural Municipality",
    pop: 8592, areaKm2: 153.33, wards: 6 },
  { id: "kwholasothar", ne: "क्व्होलासोथार गाउँपालिका", en: "Kwholasothar Rural Municipality", type: "गाउँपालिका", typeEn: "Rural Municipality",
    pop: 7960, areaKm2: 175.37, wards: 9 },
];
