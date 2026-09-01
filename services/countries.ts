import type { QuizCountry } from "@/types/country";
import type { Continent } from "@/constants/quiz";

const API_KEY = process.env.EXPO_PUBLIC_RESTCOUNTRIES_API_KEY;
const API_BASE = "https://api.restcountries.com/countries/v5";
const FIELDS = "names.common,codes.alpha_2,capitals,flag.url_png";

const REGIONS: Record<Exclude<Continent, "all">, string> = {
  africa: "Africa",
  americas: "Americas",
  asia: "Asia",
  europe: "Europe",
  oceania: "Oceania",
  antarctic: "Antarctic",
};

interface V5Country {
  names?: { common?: string };
  codes?: { alpha_2?: string };
  capitals?: { name?: string }[];
  flag?: { url_png?: string };
}

function toQuizCountry(c: V5Country): QuizCountry | null {
  const name = c.names?.common;
  const cca2 = c.codes?.alpha_2;
  const flagUrl = c.flag?.url_png;
  if (!name || !cca2 || !flagUrl) return null;

  return {
    name,
    flagUrl,
    capital: c.capitals?.[0]?.name ?? null,
    cca2,
  };
}

export async function getQuizCountries(
  region?: Continent
): Promise<QuizCountry[]> {
  if (!API_KEY) {
    throw new Error("Set EXPO_PUBLIC_RESTCOUNTRIES_API_KEY in .env");
  }

  const headers = { Authorization: `Bearer ${API_KEY}` };
  const results: QuizCountry[] = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
      response_fields: FIELDS,
    });
    if (region && region !== "all") {
      params.set("region", REGIONS[region]);
    }

    const res = await fetch(`${API_BASE}?${params}`, { headers });
    const json = await res.json();

    if (!res.ok || json.errors?.length) {
      const message =
        json.errors?.[0]?.message ?? "Failed to fetch countries";
      throw new Error(message);
    }

    for (const c of json.data?.objects ?? []) {
      const country = toQuizCountry(c);
      if (country) results.push(country);
    }

    if (!json.data?.meta?.more) break;
    offset += limit;
  }

  return results;
}
