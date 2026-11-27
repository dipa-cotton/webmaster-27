/* audio.js: Sound effects and narration (Claude voice, recordings, browser voice). */
/* ---------- audio ---------- */
const KEYS = { f: 0, b: 0, l: 0, r: 0, tl: 0, tr: 0 },
  BLOCK = { v: false },
  AUTO = { v: false },
  FOCUS = { k: -1 },
  PL = {},
  SFX = { on: true },
  AUDIO = { a: null },
  PANEL = { current: null };
let CALM = false,
  TTS = null;
// Short sound effects made in code (no audio files needed).
function chime(kind) {
  if (!SFX.on) return;
  try {
    const a = SFX.c || (SFX.c = new (window.AudioContext || window.webkitAudioContext)()),
      t = a.currentTime;
    (kind == "ok"
      ? [523, 659, 784]
      : kind == "no"
        ? [196, 165]
        : [392, 523, 659, 784, 1047]
    ).forEach((f, i) => {
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      o.connect(g);
      g.connect(a.destination);
      const s = t + i * 0.09;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.13, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
      o.start(s);
      o.stop(s + 0.45);
    });
  } catch (e) {}
}
function bestVoice(name) {
  try {
    const v = speechSynthesis.getVoices();
    if (name) {
      const f = v.find((x) => x.name == name);
      if (f) return f;
    }
    const sc = (x) =>
      (/^en/i.test(x.lang) ? 10 : 0) +
      (/natural|neural|online/i.test(x.name) ? 6 : 0) +
      (/premium|enhanced/i.test(x.name) ? 5 : 0) +
      (/google|samantha|ava|allison|aria|jenny|guy|daniel|serena|karen|moira/i.test(x.name)
        ? 3
        : 0);
    return v.slice().sort((a, b) => sc(b) - sc(a))[0];
  } catch (e) {}
}
// Stops every kind of narration.
function stopSpeech() {
  try {
    TTS && TTS.stop().catch(() => {});
  } catch (e) {}
  try {
    speechSynthesis.cancel();
  } catch (e) {}
  if (AUDIO.a) {
    AUDIO.a.pause();
    AUDIO.a = null;
  }
}
// Plays narration: recording first, then Claude voice, then the browser voice.
function speak(text, set, rec) {
  stopSpeech();
  text = String(text).slice(0, 1900);
  if (rec) {
    const a = new Audio(rec);
    a.playbackRate = set.rate || 1;
    AUDIO.a = a;
    a.play().catch(() => {});
    return;
  }
  if (TTS) {
    TTS.speak(text, { voice: set.voice || "buttery", rate: set.rate || 1 }).catch(() => {});
    return;
  }
  try {
    const u = new SpeechSynthesisUtterance(text),
      v = bestVoice(set.bvoice);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    u.rate = (set.rate || 1) * 0.97;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function b64buf(u) {
  const b = atob(u.split(",")[1]),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
}
