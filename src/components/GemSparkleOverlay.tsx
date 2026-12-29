import type { CSSProperties } from 'react';
import type { SparkleBurst, SparkleParticle } from '../utils/gemEffects';

interface GemSparkleOverlayProps {
  bursts: readonly SparkleBurst[];
}

function ParticleGlyph({ particle }: { particle: SparkleParticle }) {
  if (particle.shape === 'diamond') {
    return (
      <svg
        width={particle.size}
        height={particle.size}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.2 2.5H11.8L14.5 6.2L8 14L1.5 6.2L4.2 2.5Z"
          fill={particle.color}
          fillOpacity="0.92"
        />
        <path
          d="M4.2 2.5L8 6.2L11.8 2.5M1.5 6.2H14.5M8 6.2V14"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={particle.size}
      height={particle.size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 0.8L9.65 6.35L15.2 8L9.65 9.65L8 15.2L6.35 9.65L0.8 8L6.35 6.35L8 0.8Z"
        fill={particle.color}
      />
    </svg>
  );
}

export function GemSparkleOverlay({ bursts }: GemSparkleOverlayProps) {
  if (bursts.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="gem-sparkle-overlay"
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
    >
      {bursts.map((burst) => (
        <div
          key={burst.id}
          data-testid="gem-sparkle-burst"
          data-intensity={burst.intensity}
          style={{
            transform: `translate3d(${burst.x}px, ${burst.y}px, 0)`,
          }}
          className="fixed top-0 left-0 w-0 h-0"
        >
          {burst.particles.map((particle) => {
            const style = {
              '--sparkle-dx': `${particle.dx}px`,
              '--sparkle-dy': `${particle.dy}px`,
              '--sparkle-rot': `${particle.rotation}deg`,
              '--sparkle-delay': `${particle.delayMs}ms`,
              '--sparkle-duration': `${particle.durationMs}ms`,
              marginLeft: `${-Math.round(particle.size / 2)}px`,
              marginTop: `${-Math.round(particle.size / 2)}px`,
            } as CSSProperties;

            return (
              <span
                key={particle.id}
                data-testid="gem-sparkle-particle"
                style={style}
                className="gem-sparkle-particle absolute top-0 left-0 block"
              >
                <ParticleGlyph particle={particle} />
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
