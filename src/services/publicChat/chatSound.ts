/**
 * Short "ping" for new public chat messages, made with the Web Audio API (no sound file).
 * Browsers only allow sound after the person has clicked or typed on the page, so the audio
 * is switched on at the first click or key press; before that, new messages are silent.
 */
let ctx: AudioContext | null = null;
let lastPlayed = 0;
const SOUND_KEY = "fetann.liveChat.sound";

const unlock = () => {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* no audio */
  }
};

if (typeof window !== "undefined") {
  const once = () => {
    unlock();
    window.removeEventListener("pointerdown", once);
    window.removeEventListener("keydown", once);
  };
  window.addEventListener("pointerdown", once);
  window.addEventListener("keydown", once);
}

/** Plays the ping (at most once every 1.2 s, so a burst of messages doesn't ring repeatedly). */
export const playChatPing = () => {
  const now = Date.now();
  if (!ctx || ctx.state !== "running" || now - lastPlayed < 1200) return;
  lastPlayed = now;
  try {
    const t0 = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.2, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    // Two quick rising tones.
    for (const [freq, delay] of [
      [880, 0],
      [1318.5, 0.09],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0 + delay);
      osc.connect(gain);
      osc.start(t0 + delay);
      osc.stop(t0 + 0.55);
    }
  } catch {
    /* ignore */
  }
};

/** Sound on/off, remembered in this browser (on by default). */
export const isChatSoundOn = () => {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
};
export const setChatSoundOn = (on: boolean) => {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
};
