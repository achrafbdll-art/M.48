import { useMemo, useState } from 'react';
import { ExternalLink, Pause, Play, Volume2 } from 'lucide-react';
import {
  RELEASES,
  SPOTIFY_ARTIST_ID,
  SPOTIFY_ARTIST_URL,
} from '../data/showcaseData';
import type {
  EngagementTargetDoc,
  ReleaseItem,
  SupportTargetRef,
} from '../types/board';
import { buildSpotifyEmbedUrl, filterReleasesByYear } from '../utils/boardLogic';
import type { SparkleOrigin } from '../utils/gemEffects';
import { EngagementBar } from './EngagementBar';

type YearFilter = 'all' | '2026' | '2025' | '2024' | 'earlier';

interface SpotifyReleasesSectionProps {
  activeTrackId: string | null;
  isPlaying: boolean;
  playbackProgress: number;
  currentTimeSec: number;
  durationSec: number;
  engagementMap: Record<string, EngagementTargetDoc>;
  onToggleTrack: (trackId: string, bpm: number) => void;
  onQuickGem: (target: SupportTargetRef, origin: SparkleOrigin) => Promise<void> | void;
}

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function VinylFallbackArtwork({
  track,
  trackNumber,
  isSpinning,
}: {
  track: ReleaseItem;
  trackNumber: number;
  isSpinning: boolean;
}) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#19191F] via-[#0D0D10] to-[#08080A] overflow-hidden select-none p-6">
      <div
        className={`relative w-52 h-52 sm:w-60 sm:h-60 rounded-full border border-white/10 bg-[#0A0A0C] flex items-center justify-center shadow-2xl transition-transform duration-700 ${
          isSpinning ? 'scale-[1.02]' : ''
        }`}
      >
        <div className="absolute inset-4 rounded-full border border-white/[0.06]" />
        <div className="absolute inset-8 rounded-full border border-white/[0.06]" />
        <div className="absolute inset-12 rounded-full border border-white/[0.05]" />
        <div className="absolute inset-16 rounded-full border border-white/[0.04]" />

        <div className="relative z-10 w-24 h-24 rounded-full bg-[#DC141C] flex flex-col items-center justify-center text-center px-2 border border-black/30">
          <span className="text-[10px] font-mono-tabular uppercase tracking-widest text-white/80">
            M•48 · {String(trackNumber).padStart(2, '0')}
          </span>
          <span className="font-display text-sm font-bold uppercase text-white leading-tight line-clamp-1 mt-0.5">
            {track.title}
          </span>
          <span className="text-[10px] font-mono-tabular text-white/85 mt-0.5">
            {track.bpm} BPM
          </span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#0A0A0C] mt-1.5 border border-white/20" />
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tabular text-[#C8C3B8]">
        <span>
          {track.type} · {track.year}
        </span>
        <span>
          {track.keySignature} · {track.durationLabel}
        </span>
      </div>
    </div>
  );
}

export function SpotifyReleasesSection({
  activeTrackId,
  isPlaying,
  playbackProgress,
  currentTimeSec,
  durationSec,
  engagementMap,
  onToggleTrack,
  onQuickGem,
}: SpotifyReleasesSectionProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<string>(RELEASES[0].id);
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [embedMode, setEmbedMode] = useState<'release' | 'artist'>('release');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const effectiveTrackId =
    isPlaying && activeTrackId ? activeTrackId : selectedTrackId;

  const currentTrackIndex = Math.max(
    0,
    RELEASES.findIndex((r) => r.id === effectiveTrackId)
  );
  const currentTrack = RELEASES[currentTrackIndex] ?? RELEASES[0];
  const isCurrentTrackPlaying = isPlaying && activeTrackId === currentTrack.id;

  const filteredReleases = useMemo(
    () => filterReleasesByYear(RELEASES, yearFilter),
    [yearFilter]
  );

  const hasTrackSpotifyEmbed = Boolean(
    currentTrack.spotifyTrackId || currentTrack.spotifyAlbumId
  );

  const spotifyEmbedSrc =
    embedMode === 'artist' || !hasTrackSpotifyEmbed
      ? buildSpotifyEmbedUrl('artist', SPOTIFY_ARTIST_ID)
      : currentTrack.spotifyTrackId
      ? buildSpotifyEmbedUrl('track', currentTrack.spotifyTrackId)
      : buildSpotifyEmbedUrl('album', currentTrack.spotifyAlbumId!);

  const handlePlayTrack = (track: ReleaseItem) => {
    setSelectedTrackId(track.id);
    setEmbedMode(track.spotifyTrackId || track.spotifyAlbumId ? 'release' : 'artist');
    onToggleTrack(track.id, track.bpm);
  };

  const markCoverFailed = (id: string) => {
    setFailedCovers((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const showDeckCover = Boolean(currentTrack.coverUrl && !failedCovers[currentTrack.id]);

  return (
    <section
      id="releases"
      aria-labelledby="releases-heading"
      className="scroll-mt-16 border-b border-white/10 bg-[#0A0A0B]/28 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Architectural Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-white/10">
          <div>
            <p className="text-xs text-[#FF4B52] font-medium tracking-wide mb-2 drop-shadow-[0_1px_8px_rgba(10,10,11,0.95)]">
              La sorba · Spotify Discography
            </p>
            <h2
              id="releases-heading"
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F4F1EA] text-balance drop-shadow-[0_2px_12px_rgba(10,10,11,0.9)]"
            >
              Releases &amp; Full Catalog
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <EngagementBar
              target={{
                targetId: 'section-releases',
                targetType: 'section',
                title: 'Releases & Full Catalog',
              }}
              stats={engagementMap['section-releases']}
              onQuickGem={onQuickGem}
            />

            <div
              role="group"
              aria-label="Filter releases by year"
              className="inline-flex items-center p-1 rounded-md border border-white/10 bg-[#131316]"
            >
              {(
                [
                  { id: 'all', label: `All (${RELEASES.length})` },
                  { id: '2026', label: '2026' },
                  { id: '2025', label: '2025' },
                  { id: '2024', label: '2024' },
                  { id: 'earlier', label: '2020–23' },
                ] as const
              ).map((tab) => {
                const active = yearFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setYearFilter(tab.id)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#DC141C] text-white'
                        : 'text-[#A19E95] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <a
              href={SPOTIFY_ARTIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-white/15 bg-[#131316] hover:border-white/30 text-xs font-semibold text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Spotify Artist</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#DC141C]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Sticky Studio Deck + Integrated Spotify Streamer */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 rounded-lg border border-white/10 bg-[#111114]/92 backdrop-blur-[1px] overflow-hidden">
            {/* Active Sleeve & Studio Controls */}
            <div className="p-6">
              <div className="aspect-square max-h-[300px] w-full overflow-hidden rounded-md bg-[#0A0A0B] mb-5 border border-white/10 relative">
                {showDeckCover ? (
                  <>
                    <img
                      src={currentTrack.coverUrl}
                      alt={`${currentTrack.title} cover artwork`}
                      referrerPolicy="no-referrer"
                      onError={() => markCoverFailed(currentTrack.id)}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tabular text-[#E5E0D5]">
                      <span>
                        {String(currentTrackIndex + 1).padStart(2, '0')} · {currentTrack.type} ·{' '}
                        {currentTrack.year}
                      </span>
                      <span>
                        {currentTrack.bpm} BPM · {currentTrack.keySignature}
                      </span>
                    </div>
                  </>
                ) : (
                  <VinylFallbackArtwork
                    track={currentTrack}
                    trackNumber={currentTrackIndex + 1}
                    isSpinning={isCurrentTrackPlaying}
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-3 mb-2">
                <p className="text-xs text-[#DC141C] font-medium">
                  {isCurrentTrackPlaying ? 'Now Playing · Official Audio' : 'Selected Release'}
                </p>

                {isCurrentTrackPlaying && (
                  <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                    <span
                      className="w-0.5 h-full bg-[#DC141C] animate-eq-bar"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-0.5 h-full bg-[#DC141C] animate-eq-bar"
                      style={{ animationDelay: '160ms' }}
                    />
                    <span
                      className="w-0.5 h-full bg-[#DC141C] animate-eq-bar"
                      style={{ animationDelay: '320ms' }}
                    />
                    <span
                      className="w-0.5 h-full bg-[#DC141C] animate-eq-bar"
                      style={{ animationDelay: '120ms' }}
                    />
                  </div>
                )}
              </div>

              <h3
                data-testid="active-deck-title"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F1EA] mb-1.5"
              >
                {currentTrack.title}
              </h3>

              <p className="text-xs text-[#A19E95] mb-5">
                {currentTrack.type} · {currentTrack.year}
                {currentTrack.feat ? ` · feat. ${currentTrack.feat}` : ''} ·{' '}
                {currentTrack.accentNote}
              </p>

              {/* Progress Track & Single Deck Play Control */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#A19E95]">
                  <span className="inline-flex items-center gap-1.5 text-[#E5E0D5]">
                    <Volume2
                      className={`w-3.5 h-3.5 ${
                        isCurrentTrackPlaying ? 'text-[#DC141C]' : 'text-[#8E8A82]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {isCurrentTrackPlaying
                        ? 'Streaming official track audio'
                        : 'Ready for direct playback'}
                    </span>
                  </span>
                  <span>
                    {isCurrentTrackPlaying
                      ? `${formatSeconds(currentTimeSec)} / ${formatSeconds(durationSec)}`
                      : currentTrack.durationLabel}
                  </span>
                </div>

                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#DC141C] transition-all duration-150"
                    style={{
                      width: `${isCurrentTrackPlaying ? playbackProgress : 0}%`,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handlePlayTrack(currentTrack)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isCurrentTrackPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Pause {currentTrack.title}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Play {currentTrack.title}</span>
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/10">
                  <span className="text-[11px] text-[#A19E95]">Soutenir ce titre</span>
                  <EngagementBar
                    compact
                    target={{
                      targetId: `release-${currentTrack.id}`,
                      targetType: 'release',
                      title: currentTrack.title,
                    }}
                    stats={engagementMap[`release-${currentTrack.id}`]}
                    onQuickGem={onQuickGem}
                  />
                </div>
              </div>
            </div>

            {/* Integrated Spotify Embed Streamer (stays inside the section) */}
            <div className="border-t border-white/10 bg-[#0D0D10] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#E5E0D5] truncate">
                  {embedMode === 'artist' || !hasTrackSpotifyEmbed
                    ? 'Spotify · MIRV48 Top Tracks'
                    : `Spotify Stream · ${currentTrack.title}`}
                </p>

                <div
                  role="group"
                  aria-label="Spotify player view"
                  className="inline-flex items-center p-0.5 rounded border border-white/10 bg-[#141418] shrink-0"
                >
                  <button
                    type="button"
                    disabled={!hasTrackSpotifyEmbed}
                    onClick={() => setEmbedMode('release')}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors whitespace-nowrap ${
                      embedMode === 'release' && hasTrackSpotifyEmbed
                        ? 'bg-[#DC141C] text-white cursor-pointer'
                        : !hasTrackSpotifyEmbed
                        ? 'text-[#55524C] cursor-not-allowed'
                        : 'text-[#A19E95] hover:text-[#F4F1EA] cursor-pointer'
                    }`}
                  >
                    Track
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmbedMode('artist')}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      embedMode === 'artist' || !hasTrackSpotifyEmbed
                        ? 'bg-[#DC141C] text-white'
                        : 'text-[#A19E95] hover:text-[#F4F1EA]'
                    }`}
                  >
                    Top Tracks
                  </button>
                </div>
              </div>

              <iframe
                key={spotifyEmbedSrc}
                data-testid="spotify-embed-iframe"
                title={
                  embedMode === 'artist' || !hasTrackSpotifyEmbed
                    ? 'Spotify player for MIRV48 Top Tracks'
                    : `Spotify player for ${currentTrack.title}`
                }
                src={spotifyEmbedSrc}
                width="100%"
                height="352"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="rounded-md border-0 bg-[#0A0A0B]"
              />
            </div>
          </div>

          {/* Right Column: Complete 22-Track Real Discography with STRICTLY ONE Play Button Per Track */}
          <div className="lg:col-span-7 rounded-lg border border-white/10 bg-[#111114]/92 backdrop-blur-[1px] overflow-hidden">
            <div className="hidden sm:grid sm:grid-cols-[2.25rem_1fr_auto_4rem_6rem] items-center gap-4 px-5 py-3 border-b border-white/10 bg-[#0E0E11] text-[11px] font-mono-tabular uppercase tracking-wider text-[#7A766E]">
              <span>#</span>
              <span>Release</span>
              <span>Tempo · Key</span>
              <span className="text-right">Time</span>
              <span className="text-right">Stream</span>
            </div>

            <div data-testid="spotify-tracks-list" className="divide-y divide-white/[0.07]">
              {filteredReleases.map((track) => {
                const catalogNumber = RELEASES.findIndex((r) => r.id === track.id) + 1;
                const isSelected = currentTrack.id === track.id;
                const isRowPlaying = isPlaying && activeTrackId === track.id;
                const showRowCover = Boolean(track.coverUrl && !failedCovers[track.id]);

                return (
                  <div
                    key={track.id}
                    data-testid={`track-row-${track.id}`}
                    className={`flex items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                      isRowPlaying
                        ? 'bg-[#1D1216]'
                        : isSelected
                        ? 'bg-white/[0.04]'
                        : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <span
                        className={`text-xs font-mono-tabular w-6 shrink-0 ${
                          isRowPlaying || isSelected ? 'text-[#DC141C] font-semibold' : 'text-[#6B6860]'
                        }`}
                      >
                        {String(catalogNumber).padStart(2, '0')}
                      </span>

                      {showRowCover ? (
                        <img
                          src={track.coverUrl}
                          alt={`${track.title} sleeve`}
                          referrerPolicy="no-referrer"
                          onError={() => markCoverFailed(track.id)}
                          className="w-11 h-11 rounded-sm object-cover border border-white/10 shrink-0"
                        />
                      ) : (
                        <div
                          className="w-11 h-11 rounded-sm border border-white/10 bg-[#0A0A0C] flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <div className="w-7 h-7 rounded-full border border-white/15 bg-[#131317] flex items-center justify-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#DC141C]" />
                          </div>
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3
                            className={`text-sm sm:text-[15px] font-semibold truncate ${
                              isRowPlaying ? 'text-white' : 'text-[#F4F1EA]'
                            }`}
                          >
                            {track.title}
                          </h3>
                          {track.explicit && (
                            <span
                              title="Explicit"
                              className="text-[10px] font-mono-tabular text-[#A19E95] border border-white/20 px-1 leading-tight shrink-0"
                            >
                              E
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#A19E95] truncate mt-0.5">
                          {track.type} · {track.year}
                          {track.feat ? ` · feat. ${track.feat}` : ''} · {track.accentNote}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden md:inline text-xs font-mono-tabular text-[#7E7A72] whitespace-nowrap">
                        {track.bpm} BPM · {track.keySignature}
                      </span>

                      <span className="hidden sm:inline text-xs font-mono-tabular text-[#A19E95] w-11 text-right">
                        {track.durationLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() => handlePlayTrack(track)}
                        aria-label={`${isRowPlaying ? 'Pause' : 'Play'} ${track.title}`}
                        className={`inline-flex items-center justify-center gap-1.5 min-w-[5.25rem] px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isRowPlaying
                            ? 'bg-[#DC141C] text-white'
                            : isSelected
                            ? 'border border-[#DC141C] bg-[#DC141C]/15 text-[#F4F1EA] hover:bg-[#DC141C] hover:text-white'
                            : 'border border-white/15 bg-[#0A0A0B] text-[#F4F1EA] hover:border-[#DC141C] hover:bg-[#DC141C]/15'
                        }`}
                      >
                        {isRowPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>Play</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
