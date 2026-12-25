export type SoundType =
  | 'BANG'
  | 'BANG_RIFLE'
  | 'BANG_VOLCANIC'
  | 'HIT'
  | 'HEAL'
  | 'MISSED'
  | 'BOOM'
  | 'DEATH'
  | 'DRAW'
  | 'TURN'
  | 'FLIP'
  | 'CHECK_PASS'
  | 'CHECK_FAIL'
  | 'TICK'
  | 'STAMP'
  | 'SHOWDOWN'
  | 'VICTORY';

const SOUND_KEY = 'bang_sound_enabled';
let audioCtx: AudioContext | null = null;

export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0
): void {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

function playNoise(
  ctx: AudioContext,
  duration: number,
  gainPeak: number,
  cutoff = 1400,
  delay = 0
): void {
  const now = ctx.currentTime + delay;
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp((-i / length) * 4.2);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
}

export function playSound(sound: SoundType): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getContext();
    if (!ctx) return;

    switch (sound) {
      case 'BANG':
        playNoise(ctx, 0.16, 0.28, 1700);
        playTone(ctx, 320, 75, 0.14, 'sawtooth', 0.18);
        playTone(ctx, 2100, 1450, 0.08, 'sine', 0.04, 0.07);
        break;
      case 'BANG_RIFLE':
        playNoise(ctx, 0.26, 0.34, 1200);
        playTone(ctx, 210, 42, 0.25, 'sawtooth', 0.24);
        playNoise(ctx, 0.18, 0.12, 700, 0.1);
        break;
      case 'BANG_VOLCANIC':
        playNoise(ctx, 0.12, 0.24, 2100, 0);
        playTone(ctx, 360, 95, 0.1, 'sawtooth', 0.16, 0);
        playNoise(ctx, 0.12, 0.22, 2100, 0.09);
        playTone(ctx, 340, 88, 0.1, 'sawtooth', 0.15, 0.09);
        break;
      case 'HIT':
        playTone(ctx, 180, 52, 0.19, 'triangle', 0.26);
        playNoise(ctx, 0.08, 0.14, 650);
        break;
      case 'BOOM':
        playNoise(ctx, 0.65, 0.38, 950);
        playTone(ctx, 130, 28, 0.55, 'sawtooth', 0.28);
        playTone(ctx, 72, 22, 0.65, 'triangle', 0.26, 0.04);
        break;
      case 'HEAL':
        playTone(ctx, 440, 660, 0.16, 'sine', 0.12, 0);
        playTone(ctx, 660, 880, 0.22, 'sine', 0.12, 0.1);
        break;
      case 'MISSED':
        playTone(ctx, 1180, 480, 0.16, 'sine', 0.11);
        break;
      case 'DEATH':
        playTone(ctx, 260, 82, 0.5, 'sawtooth', 0.16);
        playTone(ctx, 130, 55, 0.55, 'triangle', 0.18, 0.08);
        break;
      case 'STAMP':
        playNoise(ctx, 0.11, 0.26, 520);
        playTone(ctx, 125, 42, 0.14, 'triangle', 0.28);
        break;
      case 'DRAW':
        playNoise(ctx, 0.06, 0.08, 2800);
        playTone(ctx, 500, 660, 0.07, 'triangle', 0.06);
        break;
      case 'FLIP':
        playNoise(ctx, 0.09, 0.15, 2400);
        playTone(ctx, 380, 620, 0.08, 'triangle', 0.07, 0.03);
        break;
      case 'CHECK_PASS':
        playTone(ctx, 440, 440, 0.18, 'triangle', 0.11, 0);
        playTone(ctx, 659.25, 659.25, 0.28, 'triangle', 0.12, 0.08);
        break;
      case 'CHECK_FAIL':
        playTone(ctx, 220, 175, 0.2, 'sawtooth', 0.11, 0);
        playTone(ctx, 165, 110, 0.28, 'triangle', 0.14, 0.11);
        break;
      case 'TICK':
        playNoise(ctx, 0.03, 0.12, 3200);
        playTone(ctx, 980, 720, 0.035, 'square', 0.04);
        break;
      case 'TURN':
        playTone(ctx, 587.3, 592, 0.12, 'triangle', 0.09, 0);
        playTone(ctx, 698.5, 704, 0.12, 'triangle', 0.09, 0.11);
        playTone(ctx, 880, 886, 0.24, 'sine', 0.1, 0.22);
        break;
      case 'SHOWDOWN':
        playTone(ctx, 587.3, 570, 0.18, 'sine', 0.11, 0);
        playTone(ctx, 698.5, 698.5, 0.16, 'sine', 0.11, 0.22);
        playTone(ctx, 523.25, 510, 0.18, 'sine', 0.1, 0.42);
        playTone(ctx, 587.3, 580, 0.36, 'triangle', 0.11, 0.64);
        break;
      case 'VICTORY':
        playTone(ctx, 440, 440, 0.18, 'triangle', 0.12, 0);
        playTone(ctx, 554.37, 554.37, 0.18, 'triangle', 0.12, 0.13);
        playTone(ctx, 659.25, 659.25, 0.22, 'triangle', 0.13, 0.26);
        playTone(ctx, 880, 880, 0.48, 'triangle', 0.14, 0.42);
        break;
    }
  } catch {
    // ignore autoplay or audio context errors
  }
}
