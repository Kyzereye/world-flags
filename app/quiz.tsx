import { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { Image as ExpoImage } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuizContext } from "@/contexts/QuizContext";
import { playCorrect, playIncorrect } from "@/utils/sound";
import type { QuizCountry } from "@/types/country";

export default function QuizScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const {
    state,
    answerQuestion,
    tickTimer,
    reset,
  } = useQuizContext();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isFlagOptionMode =
    state?.questions[0]?.mode === "country-flag" ||
    state?.questions[0]?.mode === "capital-flag";

  useEffect(() => {
    if (!state) {
      router.replace("/");
      return;
    }
  }, [state]);

  useEffect(() => {
    const hasTimer =
      state?.timeRemaining !== null &&
      state?.timeRemaining !== undefined &&
      (state.timeRemaining ?? 0) > 0 &&
      !state?.isComplete;
    if (hasTimer) {
      timerRef.current = setInterval(() => tickTimer(), 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state?.timeRemaining, state?.currentIndex, state?.isComplete, tickTimer]);

  useEffect(() => {
    if (state?.isComplete) {
      if (timerRef.current) clearInterval(timerRef.current);
      router.replace("/results");
    }
  }, [state?.isComplete]);

  if (!state || state.isComplete) return null;

  const question = state.questions[state.currentIndex];
  if (!question) return null;

  const handleAnswer = (option: QuizCountry) => {
    const result = answerQuestion(option);
    if (result) {
      result.correct ? playCorrect() : playIncorrect();
    }
  };

  const optionSize = isFlagOptionMode
    ? Math.min((width - 48 - 24) / 3 - 8, 100)
    : undefined;

  return (
    <View style={styles.outer}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.progress}>
          {state.currentIndex + 1} / {state.questions.length}
        </Text>
        {state.timeRemaining !== null && (
          <Text style={styles.timer}>
            {Math.floor((state.timeRemaining ?? 0) / 60)}:
            {String((state.timeRemaining ?? 0) % 60).padStart(2, "0")}
          </Text>
        )}
      </View>

      <View style={styles.promptArea}>
        <Text style={styles.promptText}>{question.prompt}</Text>
        {question.promptImage && (
          <View style={styles.flagContainer}>
            <ExpoImage
              source={{ uri: question.promptImage }}
              style={styles.promptFlag}
              contentFit="contain"
            />
          </View>
        )}
      </View>

      <View style={[styles.options, isFlagOptionMode && styles.optionsGrid]}>
        {question.options.map((option) => (
          <TouchableOpacity
            key={option.cca2}
            style={[
              styles.option,
              isFlagOptionMode && {
                width: optionSize,
                height: optionSize ? optionSize * 0.65 : undefined,
              },
            ]}
            onPress={() => handleAnswer(option)}
            activeOpacity={0.7}
          >
            {isFlagOptionMode ? (
              <ExpoImage
                source={{ uri: option.flagUrl }}
                style={[styles.flagOption, { width: optionSize, height: optionSize ? optionSize * 0.6 : 60 }]}
                contentFit="cover"
              />
            ) : (
              <Text style={styles.optionText} numberOfLines={2}>
                {question.mode === "flag-capital"
                  ? (option.capital ?? "Unknown")
                  : option.name}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.quit, { bottom: insets.bottom + 20 }]}
        onPress={() => {
          reset();
          router.replace("/");
        }}
      >
        <Text style={styles.quitText}>Quit</Text>
      </TouchableOpacity>
      </View>
    </View>
  );
}

const CONTENT_MAX_WIDTH = 440;

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  progress: {
    fontSize: 16,
    color: "#94a3b8",
  },
  timer: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f59e0b",
    fontVariant: ["tabular-nums"],
  },
  promptArea: {
    marginBottom: 32,
    alignItems: "center",
  },
  promptText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 20,
  },
  flagContainer: {
    width: 200,
    height: 120,
  },
  promptFlag: {
    width: "100%",
    height: "100%",
  },
  options: {
    gap: 12,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  option: {
    backgroundColor: "#1e293b",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  flagOption: {
    borderRadius: 8,
  },
  optionText: {
    fontSize: 16,
    color: "#e2e8f0",
    textAlign: "center",
  },
  quit: {
    position: "absolute",
    alignSelf: "center",
  },
  quitText: {
    fontSize: 14,
    color: "#64748b",
  },
});
