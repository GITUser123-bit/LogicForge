let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!context) context = new AudioCtor();
  return context;
}

function tone(frequency: number, start: number, duration: number, gain = 0.06): void {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  volume.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  oscillator.connect(volume);
  volume.connect(ctx.destination);
  oscillator.start(ctx.currentTime + start);
  oscillator.stop(ctx.currentTime + start + duration + 0.02);
}

export function playCorrect(enabled: boolean): void {
  if (!enabled) return;
  try {
    tone(523.25, 0, 0.14);
    tone(783.99, 0.1, 0.2);
  } catch {
    // Audio is optional.
  }
}

export function playIncorrect(enabled: boolean): void {
  if (!enabled) return;
  try {
    tone(220, 0, 0.16, 0.05);
    tone(174.61, 0.12, 0.22, 0.05);
  } catch {
    // Audio is optional.
  }
}

export function playFinish(enabled: boolean): void {
  if (!enabled) return;
  try {
    tone(523.25, 0, 0.12);
    tone(659.25, 0.1, 0.12);
    tone(783.99, 0.2, 0.22);
  } catch {
    // Audio is optional.
  }
}
