import { ArrowDownRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import {
  INSTAGRAM_PROFILE_URL,
  RELEASES,
  SPOTIFY_ARTIST_URL,
  STUDIO_MEDIA,
  YOUTUBE_CHANNEL_URL,
} from '../data/showcaseData';

interface HeroSectionProps {
  isPlayingFeatured: boolean;
  onToggleFeaturedPlay: () => void;
}

export function HeroSection({
  isPlayingFeatured,
  onToggleFeaturedPlay,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 min-h-[540px] lg:min-h-[600px] flex items-end"
    >
      <div className="absolute inset-0 bg-[#0A0A0B]/35">
        <img
          src={STUDIO_MEDIA.heroUrl}
          alt="Producer working at an analog studio console in moody dark lighting"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-48 mix-blend-lighten"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/70 via-[#0A0A0B]/30 to-[#0A0A0B]/15"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/68 via-[#0A0A0B]/25 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-14 lg:py-16">
        <p className="text-sm text-[#C8C3B8] mb-5 tracking-wide">
          Independent Label &amp; Production · Oujda / Paris
        </p>

        <h1 className="font-display font-bold uppercase leading-none tracking-tight text-[#F4F1EA] text-[clamp(3.75rem,8vw,6.75rem)] mb-7 max-w-3xl text-balance">
          MIRV
          <span className="text-[#DC141C] text-[0.54em] align-top leading-none ml-1.5 inline-block pt-[0.04em] font-bold">
            48
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <a
            href="#clips"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC141C] hover:bg-[#B81016] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Watch Latest Clip</span>
            <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onToggleFeaturedPlay}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 border border-white/20 bg-[#131316]/80 hover:bg-[#1C1C21] text-[#F4F1EA] text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlayingFeatured ? (
              <Pause className="w-4 h-4 text-[#DC141C]" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 text-[#DC141C]" aria-hidden="true" />
            )}
            <span>{isPlayingFeatured ? 'Pause WA3RA' : 'Listen WA3RA'}</span>
          </button>

          <a
            href="#releases"
            className="text-sm font-medium text-[#C8C3B8] hover:text-[#F4F1EA] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 px-2 py-2"
          >
            All {RELEASES.length} tracks
          </a>

          <a
            href={SPOTIFY_ARTIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#C8C3B8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 px-2 py-2"
          >
            <span>Spotify</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#C8C3B8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 px-2 py-2"
          >
            <span>YouTube</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#C8C3B8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 px-2 py-2"
          >
            <span>Instagram</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="text-xs text-[#A19E95] font-mono-tabular">
          Independent · 256k monthly listeners · YouTube, Spotify &amp; Instagram connected
        </p>
      </div>
    </section>
  );
}
