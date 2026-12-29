import { useState } from 'react';
import { Gem } from 'lucide-react';
import type { EngagementTargetDoc, SupportTargetRef } from '../types/board';
import { resolveSparkleOrigin, type SparkleOrigin } from '../utils/gemEffects';

interface EngagementBarProps {
  target: SupportTargetRef;
  stats?: EngagementTargetDoc;
  compact?: boolean;
  onQuickGem: (target: SupportTargetRef, origin: SparkleOrigin) => Promise<void> | void;
}

export function EngagementBar({
  target,
  stats,
  compact = false,
  onQuickGem,
}: EngagementBarProps) {
  const [pulseCount, setPulseCount] = useState(0);
  const gemsCount = stats?.gemsCount ?? 0;

  const handleGemClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const origin = resolveSparkleOrigin(e.currentTarget, e.clientX, e.clientY);
    setPulseCount((prev) => prev + 1);
    void onQuickGem(target, origin);
  };

  return (
    <div
      data-testid={`engagement-bar-${target.targetId}`}
      className="inline-flex flex-wrap items-center gap-1.5"
    >
      <button
        type="button"
        onClick={handleGemClick}
        data-pulse={pulseCount}
        aria-label={`Envoyer 1 Gemme à ${target.title}`}
        className={`inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#131316]/90 hover:border-[#FF4B52]/70 hover:bg-[#1E1318] text-[#F4F1EA] transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-[11px] font-medium' : 'px-3 py-2 text-xs font-semibold'
        }`}
      >
        <Gem
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#FF4B52] shrink-0`}
          aria-hidden="true"
        />
        <span>+1 Gemme</span>
        <span
          data-testid={`gem-count-${target.targetId}`}
          className="font-mono-tabular text-[#E5E0D5] pl-1 border-l border-white/15"
        >
          {gemsCount}
        </span>
      </button>
    </div>
  );
}
