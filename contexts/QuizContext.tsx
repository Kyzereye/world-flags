import React, { createContext, useContext } from "react";
import { useQuiz } from "@/hooks/useQuiz";

type QuizContextValue = ReturnType<typeof useQuiz>;

const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const quiz = useQuiz();
  return (
    <QuizContext.Provider value={quiz}>{children}</QuizContext.Provider>
  );
}

export function useQuizContext() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuizContext must be used within QuizProvider");
  return ctx;
}
