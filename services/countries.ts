import type { Country } from "@/types/country";
import type { QuizCountry } from "@/types/country";
import type { Continent } from "@/constants/quiz";

const API_BASE = "https://restcountries.com/v3.1";
const FIELDS = "name,flags,cca2,region,capital";

function toQuizCountry(c: Country): QuizCountry {
  return {
    name: c.name.common,
    flagUrl: c.flags.png,
    capital: c.capital?.[0] ?? null,
    cca2: c.cca2,
  };
}

async function fetchCountries(region?: Continent): Promise<Country[]> {
  const url =
    region && region !== "all"
      ? `${API_BASE}/region/${region}?fields=${FIELDS}`
      : `${API_BASE}/all?fields=${FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch countries");
  return res.json();
}

export async function getQuizCountries(
  region?: Continent
): Promise<QuizCountry[]> {
  const countries = await fetchCountries(region);
  return countries
    .filter((c) => c.name?.common && c.flags?.png)
    .map(toQuizCountry);
}
