// Small sounds, made on the spot with WebAudio: no audio files, no
// network, just a click, a purr, a lock and the lamp catching.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') void context.resume();
    return context;
  }

  /** The first user gesture unlocks sound; browsers ask for one. */
  function unlock() {
    ensure();
  }

  function tone(freq, start, length, type, gain) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    amp.gain.setValueAtTime(0, ctx.currentTime + start);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  }

  function click() {
    tone(660, 0, 0.07, 'triangle', 0.12);
  }

  /** Marlow's purr: a low wobble that rises and falls twice. */
  function purr() {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoAmp = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, ctx.currentTime);
    lfo.frequency.setValueAtTime(9, ctx.currentTime);
    lfoAmp.gain.setValueAtTime(18, ctx.currentTime);
    lfo.connect(lfoAmp);
    lfoAmp.connect(osc.frequency);
    amp.gain.setValueAtTime(0, ctx.currentTime);
    amp.gain.linearRampToValueAtTime(0.10, ctx.currentTime + 0.08);
    amp.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.9);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    lfo.start();
    osc.stop(ctx.currentTime + 1.0);
    lfo.stop(ctx.currentTime + 1.0);
  }

  function unlockSound() {
    tone(392, 0, 0.12, 'triangle', 0.14);
    tone(587, 0.09, 0.18, 'triangle', 0.14);
  }

  /** Oil pouring: a short falling shimmer. */
  function pour() {
    tone(880, 0, 0.25, 'sine', 0.08);
    tone(660, 0.08, 0.25, 'sine', 0.08);
    tone(440, 0.16, 0.3, 'sine', 0.08);
  }

  /** The lamp catches: a little rising arpeggio. */
  function winChime() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => tone(freq, i * 0.12, 0.5, 'triangle', 0.14));
  }

  function denied() {
    tone(196, 0, 0.12, 'square', 0.06);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { unlock, click, purr, unlockSound, pour, winChime, denied, toggleMute };
}
