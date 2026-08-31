import { useState, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuizContext } from "@/contexts/QuizContext";
import { QUIZ_MODES, CONTINENTS, DIFFICULTIES } from "@/constants/quiz";
import type { QuizMode, Continent, Difficulty } from "@/constants/quiz";
import { initSounds } from "@/utils/sound";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { startQuiz, loading, error, state } = useQuizContext();
  const [mode, setMode] = useState<QuizMode>("flag-country");
  const [continent, setContinent] = useState<Continent>("all");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  useEffect(() => {
    initSounds();
  }, []);

  useEffect(() => {
    if (state && !loading && !error) {
      router.replace("/quiz");
    }
  }, [state, loading, error]);

  useEffect(() => {
    if (error) {
      Alert.alert("Error", error);
    }
  }, [error]);

  const handleStart = async () => {
    await startQuiz(mode, continent, difficulty);
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + 20 }]}
      contentContainerStyle={[styles.content, styles.contentCentered]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>World Flags Quiz</Text>
      <Text style={styles.subtitle}>Test your geography knowledge</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quiz Mode</Text>
        <View style={styles.options}>
          {QUIZ_MODES.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.option, mode === m.value && styles.optionSelected]}
              onPress={() => setMode(m.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  mode === m.value && styles.optionTextSelected,
                ]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Continent</Text>
        <View style={styles.optionsRow}>
          {CONTINENTS.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.optionSmall, continent === c.value && styles.optionSelected]}
              onPress={() => setContinent(c.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionTextSmall,
                  continent === c.value && styles.optionTextSelected,
                ]}
              >
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Difficulty</Text>
        <View style={styles.options}>
          {DIFFICULTIES.map((d) => (
            <TouchableOpacity
              key={d.id}
              style={[styles.option, difficulty === d.id && styles.optionSelected]}
              onPress={() => setDifficulty(d.id)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  difficulty === d.id && styles.optionTextSelected,
                ]}
              >
                {d.label} ({d.questions}
                {d.timer ? " + timer" : ""})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleStart}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Start Quiz</Text>
        )}
      </TouchableOpacity>

      <View style={{ height: insets.bottom + 40 }} />
    </ScrollView>
  );
}

const CONTENT_MAX_WIDTH = 440;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  contentCentered: {
    maxWidth: CONTENT_MAX_WIDTH,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  options: {
    gap: 10,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    backgroundColor: "#1e293b",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  optionSmall: {
    backgroundColor: "#1e293b",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  optionSelected: {
    borderColor: "#3b82f6",
    backgroundColor: "#1e3a5f",
  },
  optionText: {
    fontSize: 16,
    color: "#e2e8f0",
  },
  optionTextSmall: {
    fontSize: 14,
    color: "#e2e8f0",
  },
  optionTextSelected: {
    color: "#93c5fd",
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
});
