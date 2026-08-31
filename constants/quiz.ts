export const QUIZ_MODES = [
  { id: "flag-country", label: "Flag → Country", value: "flag-country" },
  { id: "country-flag", label: "Country → Flag", value: "country-flag" },
  { id: "flag-capital", label: "Flag → Capital", value: "flag-capital" },
  { id: "capital-flag", label: "Capital → Flag", value: "capital-flag" },
] as const;

export type QuizMode = (typeof QUIZ_MODES)[number]["value"];

export const CONTINENTS = [
  { id: "all", label: "All", value: "all" },
  { id: "africa", label: "Africa", value: "africa" },
  { id: "americas", label: "Americas", value: "americas" },
  { id: "asia", label: "Asia", value: "asia" },
  { id: "europe", label: "Europe", value: "europe" },
  { id: "oceania", label: "Oceania", value: "oceania" },
  { id: "antarctic", label: "Antarctica", value: "antarctic" },
] as const;

export type Continent = (typeof CONTINENTS)[number]["value"];

export const DIFFICULTIES = [
  { id: "easy", label: "Easy", questions: 5, timer: false },
  { id: "medium", label: "Medium", questions: 10, timer: false },
  { id: "hard", label: "Hard", questions: 20, timer: false },
  { id: "extra-hard", label: "Extra Hard", questions: 20, timer: true },
] as const;

export type Difficulty = (typeof DIFFICULTIES)[number]["id"];

export const EXTRA_HARD_TIME_SECONDS = 4 * 60; // 4 minutes total
