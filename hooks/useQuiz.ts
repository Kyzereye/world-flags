import { useState, useCallback } from "react";
import { getQuizCountries } from "@/services/countries";
import type { QuizCountry } from "@/types/country";
import type { QuizMode, Continent, Difficulty } from "@/constants/quiz";
import {
  DIFFICULTIES,
  EXTRA_HARD_TIME_SECONDS,
} from "@/constants/quiz";

export interface QuizQuestion {
  id: string;
  correct: QuizCountry;
  options: QuizCountry[];
  prompt: string;
  promptImage?: string;
  mode: QuizMode;
}

export interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: (boolean | null)[];
  timeRemaining: number | null;
  isComplete: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickRandom<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

function buildQuestion(
  mode: QuizMode,
  pool: QuizCountry[],
  used: Set<string>
): QuizQuestion | null {
  const withCapital = pool.filter((c) => c.capital);
  const usable =
    mode === "flag-capital" || mode === "capital-flag" ? withCapital : pool;
  const unused = usable.filter((c) => !used.has(c.cca2));
  if (unused.length === 0) return null;

  const correct = pickRandom(unused, 1)[0];
  used.add(correct.cca2);

  const wrongPool = usable.filter((c) => c.cca2 !== correct.cca2);
  if (wrongPool.length < 5) return null;
  const wrongOptions = pickRandom(wrongPool, 5);
  const options = shuffle([correct, ...wrongOptions]);

  let prompt: string;
  let promptImage: string | undefined;

  switch (mode) {
    case "flag-country":
      prompt = "Which country is this flag from?";
      promptImage = correct.flagUrl;
      break;
    case "country-flag":
      prompt = `Which flag belongs to ${correct.name}?`;
      break;
    case "flag-capital":
      prompt = "What is the capital of this country?";
      promptImage = correct.flagUrl;
      break;
    case "capital-flag":
      prompt = `Which country has the capital ${correct.capital}?`;
      break;
    default:
      prompt = "";
  }

  return {
    id: `${correct.cca2}-${Date.now()}`,
    correct,
    options,
    prompt,
    promptImage,
    mode,
  };
}

export interface QuizSettings {
  mode: QuizMode;
  continent: Continent;
  difficulty: Difficulty;
}

export function useQuiz() {
  const [state, setState] = useState<QuizState | null>(null);
  const [lastSettings, setLastSettings] = useState<QuizSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startQuiz = useCallback(
    async (mode: QuizMode, continent: Continent, difficulty: Difficulty) => {
      setLoading(true);
      setError(null);
      try {
        const countries = await getQuizCountries(continent);
        const diff = DIFFICULTIES.find((d) => d.id === difficulty);
        const questionCount = diff?.questions ?? 10;
        const hasTimer = diff?.timer ?? false;

        const pool =
          mode === "flag-capital" || mode === "capital-flag"
            ? countries.filter((c) => c.capital)
            : countries;

        if (pool.length < 6) {
          setError("Not enough countries in this region for this quiz mode.");
          setLoading(false);
          return;
        }

        const questions: QuizQuestion[] = [];
        const used = new Set<string>();

        for (let i = 0; i < questionCount; i++) {
          const q = buildQuestion(mode, pool, used);
          if (!q) break;
          questions.push(q);
        }

        if (questions.length < 3) {
          setError("Not enough countries in this region for this quiz.");
          setLoading(false);
          return;
        }

        setState({
          questions,
          currentIndex: 0,
          answers: questions.map(() => null),
          timeRemaining: hasTimer ? EXTRA_HARD_TIME_SECONDS : null,
          isComplete: false,
        });
        setLastSettings({ mode, continent, difficulty });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load quiz.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const answerQuestion = useCallback(
    (selected: QuizCountry) => {
      if (!state || state.isComplete) return;
      const q = state.questions[state.currentIndex];
      const correct = q.correct.cca2 === selected.cca2;
      const newAnswers = [...state.answers];
      newAnswers[state.currentIndex] = correct;

      const nextIndex = state.currentIndex + 1;
      const isComplete = nextIndex >= state.questions.length;

      setState({
        ...state,
        answers: newAnswers,
        currentIndex: nextIndex,
        isComplete,
      });

      return { correct, isComplete };
    },
    [state]
  );

  const tickTimer = useCallback(() => {
    if (!state?.timeRemaining || state.isComplete) return;
    const next = state.timeRemaining - 1;
    if (next <= 0) {
      const newAnswers = [...state.answers];
      newAnswers[state.currentIndex] = false; // Wrong by timeout
      const nextIndex = state.currentIndex + 1;
      const isComplete = nextIndex >= state.questions.length;
      setState({
        ...state,
        answers: newAnswers,
        currentIndex: nextIndex,
        timeRemaining: 0,
        isComplete,
      });
    } else {
      setState({ ...state, timeRemaining: next });
    }
  }, [state]);

  const reset = useCallback(() => {
    setState(null);
    setLastSettings(null);
    setError(null);
  }, []);

  const playAgain = useCallback(async () => {
    if (lastSettings) {
      await startQuiz(
        lastSettings.mode,
        lastSettings.continent,
        lastSettings.difficulty
      );
    }
  }, [lastSettings, startQuiz]);

  return {
    state,
    loading,
    error,
    startQuiz,
    answerQuestion,
    tickTimer,
    reset,
    playAgain,
    lastSettings,
  };
}
