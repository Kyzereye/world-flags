import { Stack } from "expo-router";
import { QuizProvider } from "@/contexts/QuizContext";

export default function RootLayout() {
  return (
    <QuizProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </QuizProvider>
  );
}
