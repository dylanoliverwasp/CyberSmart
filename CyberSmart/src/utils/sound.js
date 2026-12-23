// Optional gentle Web Audio sound effects for CyberSmart.
// Default is strictly OFF (never autoplay sound).

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(frequency, duration = 0.12, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind, enabled) {
  if (!enabled) return;
  try {
    switch (kind) {
      case 'tap':
        playTone(520, 0.06, 'sine', 0.05);
        break;
      case 'correct':
        playTone(523.25, 0.12, 'triangle', 0.08, 0);
        playTone(659.25, 0.16, 'triangle', 0.08, 0.08);
        break;
      case 'gentle':
        playTone(340, 0.12, 'sine', 0.05, 0);
        playTone(300, 0.14, 'sine', 0.04, 0.09);
        break;
      case 'reward':
        playTone(523.25, 0.14, 'triangle', 0.08, 0);
        playTone(659.25, 0.14, 'triangle', 0.08, 0.1);
        playTone(783.99, 0.16, 'triangle', 0.08, 0.2);
        playTone(1046.5, 0.28, 'triangle', 0.09, 0.3);
        break;
      default:
        break;
    }
  } catch {
    // Ignore audio errors gracefully on restricted devices
  }
}
