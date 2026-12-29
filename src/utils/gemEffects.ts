export type SparkleIntensity = 'gem' | 'tip';

export interface SparkleParticle {
  id: string;
  shape: 'diamond' | 'spark';
  dx: number;
  dy: number;
  rotation: number;
  size: number;
  delayMs: number;
  durationMs: number;
  color: string;
}

export interface SparkleBurst {
  id: string;
  x: number;
  y: number;
  intensity: SparkleIntensity;
  particles: SparkleParticle[];
}

export interface SparkleOrigin {
  x: number;
  y: number;
}

const SPARKLE_COLORS_GEM = ['#FF4B52', '#F4F1EA', '#FBBF24', '#FCA5A5'] as const;
const SPARKLE_COLORS_TIP = ['#FBBF24', '#FF4B52', '#FDE68A', '#F4F1EA', '#FB7185'] as const;

function nextPseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createSparkleBurst(
  origin: SparkleOrigin,
  intensity: SparkleIntensity = 'gem',
  seed = Date.now()
): SparkleBurst {
  const count = intensity === 'tip' ? 16 : 10;
  const palette = intensity === 'tip' ? SPARKLE_COLORS_TIP : SPARKLE_COLORS_GEM;
  const burstId = `burst-${seed.toString(36)}-${Math.floor(nextPseudoRandom(seed) * 10000).toString(36)}`;

  const particles: SparkleParticle[] = [];
  for (let i = 0; i < count; i++) {
    const r1 = nextPseudoRandom(seed + i * 3 + 1);
    const r2 = nextPseudoRandom(seed + i * 3 + 2);
    const r3 = nextPseudoRandom(seed + i * 3 + 3);

    const spreadFactor = count > 1 ? i / (count - 1) - 0.5 : 0;
    const baseSpread = intensity === 'tip' ? 112 : 76;
    const dx = Math.round(spreadFactor * baseSpread + (r1 - 0.5) * 24);
    const minRise = intensity === 'tip' ? 54 : 38;
    const maxExtraRise = intensity === 'tip' ? 68 : 48;
    const dy = -Math.round(minRise + r2 * maxExtraRise);
    const rotation = Math.round((r1 - 0.5) * 110);
    const size = Math.round((intensity === 'tip' ? 10 : 8) + r3 * 5);
    const delayMs = Math.round(i * (intensity === 'tip' ? 9 : 11));
    const durationMs = Math.round((intensity === 'tip' ? 760 : 660) + r2 * 220);

    particles.push({
      id: `${burstId}-p${i}`,
      shape: i % 2 === 0 ? 'spark' : 'diamond',
      dx,
      dy,
      rotation,
      size,
      delayMs,
      durationMs,
      color: palette[i % palette.length],
    });
  }

  return {
    id: burstId,
    x: Math.round(origin.x),
    y: Math.round(origin.y),
    intensity,
    particles,
  };
}

export function resolveSparkleOrigin(
  el?: HTMLElement | null,
  clientX?: number,
  clientY?: number
): SparkleOrigin {
  if (
    typeof clientX === 'number' &&
    typeof clientY === 'number' &&
    clientX > 0 &&
    clientY > 0
  ) {
    return { x: clientX, y: clientY };
  }
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  if (typeof window !== 'undefined') {
    return {
      x: Math.round(window.innerWidth / 2),
      y: Math.round(window.innerHeight / 2),
    };
  }
  return { x: 0, y: 0 };
}

let cachedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext || win.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!cachedAudioContext || cachedAudioContext.state === 'closed') {
    cachedAudioContext = new AudioCtx();
  }
  return cachedAudioContext;
}

export function playGemSparkleSound(intensity: SparkleIntensity = 'gem'): boolean {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return false;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes =
      intensity === 'tip'
        ? [1567.98, 2093.0, 2637.02, 3520.0]
        : [1760.0, 2637.02, 3520.0];
    const spacingSec = intensity === 'tip' ? 0.042 : 0.036;
    const peakGain = intensity === 'tip' ? 0.055 : 0.045;
    const decaySec = intensity === 'tip' ? 0.21 : 0.16;

    notes.forEach((freq, idx) => {
      const start = now + idx * spacingSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.025, start + decaySec);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain * (idx === 0 ? 1 : 0.82), start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + decaySec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + decaySec + 0.02);
    });

    return true;
  } catch {
    return false;
  }
}
