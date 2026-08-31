export interface Country {
  name: { common: string };
  flags: { png: string; svg: string };
  cca2: string;
  region: string;
  capital?: string[];
}

export interface QuizCountry {
  name: string;
  flagUrl: string;
  capital: string | null;
  cca2: string;
}
