// WebAudio synth SFX: no assets, mutable with M / button.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio unavailable */ }
}
export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.15, 'sawtooth', 0.07, -80),
  block: () => tone(300, 0.1, 'square', 0.04),
  burst: () => { tone(660, 0.3, 'sine', 0.09, 660); tone(990, 0.35, 'triangle', 0.06, 440); },
  hurt: () => tone(110, 0.2, 'sawtooth', 0.08, -40),
  coin: () => tone(1320, 0.12, 'sine', 0.05, 300),
  turn: () => tone(440, 0.1, 'triangle', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.07), i * 110)),
};
