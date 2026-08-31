import { Audio } from "expo-av";

const SOUNDS = {
  correct: "https://assets.mixkit.co/active_storage/sfx/1998-success.mp3",
  incorrect: "https://assets.mixkit.co/active_storage/sfx/2000-fail.mp3",
};

let correctSound: Audio.Sound | null = null;
let incorrectSound: Audio.Sound | null = null;

async function loadSounds() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  } catch {
    // Ignore mode errors
  }
}

export async function playCorrect() {
  try {
    if (!correctSound) {
      const { sound } = await Audio.Sound.createAsync({
        uri: SOUNDS.correct,
      });
      correctSound = sound;
    }
    await correctSound.replayAsync();
  } catch {
    // Silently fail - app works without sound
  }
}

export async function playIncorrect() {
  try {
    if (!incorrectSound) {
      const { sound } = await Audio.Sound.createAsync({
        uri: SOUNDS.incorrect,
      });
      incorrectSound = sound;
    }
    await incorrectSound.replayAsync();
  } catch {
    // Silently fail
  }
}

export async function initSounds() {
  await loadSounds();
}
