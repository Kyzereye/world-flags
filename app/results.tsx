import { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuizContext } from "@/contexts/QuizContext";

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const { state, reset, playAgain, loading } = useQuizContext();

  useEffect(() => {
    if (state && !state.isComplete && !loading) {
      router.replace("/quiz");
    }
  }, [state?.isComplete, loading]);

  if (!state) {
    router.replace("/");
    return null;
  }

  const score = state.answers.filter(Boolean).length;
  const total = state.questions.length;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const handlePlayAgain = async () => {
    await playAgain();
  };

  const handleHome = () => {
    reset();
    router.replace("/");
  };

  const getMessage = () => {
    if (percent >= 90) return "Outstanding!";
    if (percent >= 70) return "Great job!";
    if (percent >= 50) return "Not bad!";
    return "Keep practicing!";
  };

  return (
    <View style={styles.outer}>
      <ScrollView
        style={[styles.container, { paddingTop: insets.top + 40 }]}
        contentContainerStyle={[
          styles.content,
          styles.contentCentered,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
      <Text style={styles.title}>Quiz Complete</Text>

      <View style={styles.scoreBox}>
        <Text style={styles.score}>{score} / {total}</Text>
        <Text style={styles.percent}>{percent}%</Text>
        <Text style={styles.message}>{getMessage()}</Text>
      </View>

      <View style={styles.breakdown}>
        <Text style={styles.breakdownTitle}>Breakdown</Text>
        {state.questions.map((q, i) => {
          const correct = state.answers[i];
          const label =
            q.mode === "flag-country" || q.mode === "flag-capital"
              ? q.correct.name
              : q.correct.name;
          return (
            <View
              key={q.id}
              style={[
                styles.row,
                correct === true && styles.rowCorrect,
                correct === false && styles.rowIncorrect,
              ]}
            >
              <Text style={styles.rowIcon}>{correct === true ? "✓" : "✗"}</Text>
              <Text style={styles.rowText} numberOfLines={1}>
                {i + 1}. {label}
              </Text>
              <ExpoImage
                source={{ uri: q.correct.flagUrl }}
                style={styles.rowFlag}
                contentFit="cover"
              />
            </View>
          );
        })}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handlePlayAgain}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {loading ? "Loading…" : "Play Again"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={handleHome}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Home</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
  },
  content: {
    paddingHorizontal: 24,
  },
  contentCentered: {
    maxWidth: 440,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 24,
  },
  scoreBox: {
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 32,
  },
  score: {
    fontSize: 48,
    fontWeight: "800",
    color: "#3b82f6",
    marginBottom: 4,
  },
  percent: {
    fontSize: 20,
    color: "#94a3b8",
    marginBottom: 8,
  },
  message: {
    fontSize: 18,
    fontWeight: "600",
    color: "#22c55e",
  },
  breakdown: {
    marginBottom: 32,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
    backgroundColor: "#1e293b",
  },
  rowCorrect: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
  },
  rowIncorrect: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  rowIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  rowText: {
    flex: 1,
    fontSize: 16,
    color: "#e2e8f0",
    marginRight: 8,
  },
  rowFlag: {
    width: 36,
    height: 24,
    borderRadius: 4,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    backgroundColor: "#3b82f6",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonSecondary: {
    backgroundColor: "#475569",
  },
  buttonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
});
