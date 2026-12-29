import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Film,
  Gem,
  Play,
} from 'lucide-react';
import {
  ARTIST_SOCIAL_PROFILES,
  ARTIST_STATS,
  INSTAGRAM_PROFILE_URL,
  INSTAGRAM_REELS,
  INSTAGRAM_REELS_STRIP_URL,
  LAKAMURA_INSTAGRAM_URL,
  LAKAMURA_YOUTUBE_URL,
  SPOTIFY_ARTIST_URL,
  STUDIO_MEDIA,
  YOUTUBE_CHANNEL_URL,
} from '../data/showcaseData';
import type {
  EngagementTargetDoc,
  ReelFilter,
  SupportEntryDoc,
  SupportTargetRef,
} from '../types/board';
import {
  buildInstagramEmbedUrl,
  computeSupportSummary,
  filterInstagramReels,
  validateEmailAlert,
} from '../utils/boardLogic';
import type { SparkleOrigin } from '../utils/gemEffects';
import { EngagementBar } from './EngagementBar';
import {
  FacebookColorIcon,
  InstagramColorIcon,
  YouTubeColorIcon,
} from './SocialBrandIcons';
import { SpotifyReleasesSection } from './SpotifyReleasesSection';

interface ShowcaseSectionsProps {
  activeTrackId: string | null;
  isPlaying: boolean;
  playbackProgress: number;
  currentTimeSec: number;
  durationSec: number;
  isSignedIn: boolean;
  engagementMap: Record<string, EngagementTargetDoc>;
  supportFeed: SupportEntryDoc[];
  onToggleTrack: (trackId: string, bpm: number) => void;
  onSaveAlert: (email: string) => Promise<void>;
  onQuickGem: (target: SupportTargetRef, origin: SparkleOrigin) => Promise<void> | void;
}

export function ShowcaseSections({
  activeTrackId,
  isPlaying,
  playbackProgress,
  currentTimeSec,
  durationSec,
  isSignedIn,
  engagementMap,
  supportFeed,
  onToggleTrack,
  onSaveAlert,
  onQuickGem,
}: ShowcaseSectionsProps) {
  const [reelFilter, setReelFilter] = useState<ReelFilter>('all');
  const [selectedReelId, setSelectedReelId] = useState<string>(INSTAGRAM_REELS[0].id);

  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [submittingAlert, setSubmittingAlert] = useState(false);

  const filteredReels = useMemo(
    () => filterInstagramReels(INSTAGRAM_REELS, reelFilter),
    [reelFilter]
  );

  const activeReel =
    INSTAGRAM_REELS.find((r) => r.id === selectedReelId) ?? INSTAGRAM_REELS[0];

  const instagramEmbedSrc = buildInstagramEmbedUrl(activeReel.id);

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateEmailAlert(email, consent);
    if (!check.ok || !check.value) {
      setAlertError(check.error || 'Please check your email and consent.');
      setAlertMessage(null);
      return;
    }
    setSubmittingAlert(true);
    setAlertError(null);
    try {
      await onSaveAlert(check.value.email);
      setAlertMessage(
        isSignedIn
          ? `Registered ${check.value.email} to your release alert profile.`
          : `Saved ${check.value.email} locally. Sign in with Google anytime to sync alerts.`
      );
      setEmail('');
    } catch (err) {
      setAlertError(err instanceof Error ? err.message : 'Unable to save alert.');
    } finally {
      setSubmittingAlert(false);
    }
  };

  const supportSummary = useMemo(
    () => computeSupportSummary(engagementMap),
    [engagementMap]
  );

  return (
    <>
      <SpotifyReleasesSection
        activeTrackId={activeTrackId}
        isPlaying={isPlaying}
        playbackProgress={playbackProgress}
        currentTimeSec={currentTimeSec}
        durationSec={durationSec}
        engagementMap={engagementMap}
        onToggleTrack={onToggleTrack}
        onQuickGem={onQuickGem}
      />

      {/* Section 3: Official Instagram Reels & Dynamic Films Feed */}
      <section
        id="reels"
        aria-labelledby="reels-heading"
        className="scroll-mt-16 border-b border-white/10 bg-[#0D0D0F]/45 py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs text-[#FF4B52] font-medium tracking-wide mb-1.5 drop-shadow-[0_1px_8px_rgba(10,10,11,0.95)]">
                Les films · @mirv48
              </p>
              <h2
                id="reels-heading"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F1EA] text-balance drop-shadow-[0_2px_12px_rgba(10,10,11,0.9)]"
              >
                Instagram Reels &amp; Dynamic Films
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <EngagementBar
                target={{
                  targetId: 'section-reels',
                  targetType: 'section',
                  title: 'Instagram Reels & Dynamic Films',
                }}
                stats={engagementMap['section-reels']}
                onQuickGem={onQuickGem}
              />

              <div
                role="group"
                aria-label="Filter Instagram reels"
                className="inline-flex items-center p-1 rounded-md border border-white/10 bg-[#131316]"
              >
                {(
                  [
                    { id: 'all', label: 'All Reels' },
                    { id: 'artist', label: '@mirv48' },
                    { id: 'collab', label: 'Crew & Collabs' },
                  ] as const
                ).map((tab) => {
                  const active = reelFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setReelFilter(tab.id);
                        const nextList = filterInstagramReels(INSTAGRAM_REELS, tab.id);
                        if (nextList.length > 0 && !nextList.some((r) => r.id === selectedReelId)) {
                          setSelectedReelId(nextList[0].id);
                        }
                      }}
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
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Film className="w-4 h-4" aria-hidden="true" />
                <span>Open @mirv48 on Instagram</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Live Embedded Instagram Reel Player */}
            <div className="lg:col-span-5 rounded-lg border border-white/10 bg-[#131316]/92 backdrop-blur-[1px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-mono-tabular text-[#DC141C] truncate">
                    @{activeReel.by} · {activeReel.trackRef}
                  </p>
                  <p className="text-sm font-semibold text-[#F4F1EA] truncate">
                    {activeReel.caption}
                  </p>
                </div>
                <a
                  href={activeReel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/15 hover:border-[#DC141C] text-xs font-medium text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3 text-[#DC141C]" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-md overflow-hidden bg-[#0A0A0B]">
                <iframe
                  data-testid="instagram-reel-embed"
                  title={`Instagram Reel by @${activeReel.by}: ${activeReel.caption}`}
                  src={instagramEmbedSrc}
                  width="100%"
                  height="520"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  loading="lazy"
                  className="w-full border-0 bg-[#0A0A0B]"
                />
              </div>
            </div>

            {/* Right Column: Official Instagram Filmstrip & Dynamic Reel Cards */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-lg overflow-hidden border border-white/10 bg-[#0A0A0B]">
                <img
                  data-testid="instagram-strip-image"
                  src={INSTAGRAM_REELS_STRIP_URL}
                  alt="Official MIRV48, Lakamuraaa, and Kawtar Samihoff Instagram Reels filmstrip featuring WA3RA and ABERDI"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover"
                />
                <div className="px-4 py-3 border-t border-white/10 bg-[#131316] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#A19E95]">
                  <span>
                    Featured Instagram Reels · @mirv48 · @lakamuraaa · @kawtarsamihoff
                  </span>
                  <a
                    href={INSTAGRAM_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#F4F1EA] hover:text-[#DC141C] font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    instagram.com/mirv48
                  </a>
                </div>
              </div>

              <div
                data-testid="instagram-reels-grid"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {filteredReels.map((reel, idx) => {
                  const isSelected = reel.id === activeReel.id;
                  return (
                    <article
                      key={reel.id}
                      className={`rounded-lg border p-4 transition-colors flex flex-col justify-between gap-3 backdrop-blur-[1px] ${
                        isSelected
                          ? 'border-[#DC141C] bg-[#191316]/92'
                          : 'border-white/10 bg-[#131316]/90 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#A19E95] mb-1.5">
                          <span className="font-mono-tabular text-[#DC141C]">
                            {String(idx + 1).padStart(2, '0')} · @{reel.by}
                          </span>
                          <span className="font-mono-tabular">{reel.durationLabel}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-[#F4F1EA] line-clamp-2">
                          {reel.caption}
                        </h3>
                        <p className="text-xs text-[#A19E95] mt-1">{reel.trackRef}</p>
                      </div>

                      <div className="space-y-2.5 pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedReelId(reel.id)}
                            aria-label={`Play reel by @${reel.by}: ${reel.caption}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#DC141C] text-white'
                                : 'border border-white/15 bg-[#0A0A0B] text-[#F4F1EA] hover:border-white/30'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isSelected ? 'Playing in Embed' : 'Load Reel'}</span>
                          </button>

                          <a
                            href={reel.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open reel by @${reel.by} on Instagram`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#C8C3B8] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Watch</span>
                            <ExternalLink className="w-3 h-3 text-[#DC141C]" aria-hidden="true" />
                          </a>
                        </div>

                        <EngagementBar
                          compact
                          target={{
                            targetId: `reel-${reel.id}`,
                            targetType: 'reel',
                            title: `@${reel.by} · ${reel.caption}`,
                          }}
                          stats={engagementMap[`reel-${reel.id}`]}
                          onQuickGem={onQuickGem}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Artist & Studio (L'artiste) */}
      <section
        id="studio"
        aria-labelledby="studio-heading"
        className="scroll-mt-16 border-b border-white/10 bg-[#0A0A0B]/28 py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[360px] rounded-lg overflow-hidden border border-white/10 bg-[#131316]">
                <img
                  src={STUDIO_MEDIA.artistPortraitUrl}
                  alt="Studio engineer mixing tracks at an analog console"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs text-[#DC141C] font-medium tracking-wide mb-2">
                  Le mqaddem
                </p>
                <h2
                  id="studio-heading"
                  className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F1EA] mb-5"
                >
                  The Artist &amp; Production Unit
                </h2>
                <p className="text-base text-[#D4D0C8] leading-relaxed mb-4 max-w-2xl">
                  MIRV48 is an independent rapper and songwriter from Oujda crafting stark nocturnal
                  production between Morocco and France. Every drop pairs analog studio craft with
                  tightly coordinated visual, press, and stage execution.
                </p>
                <p className="text-sm text-[#A19E95] leading-relaxed max-w-2xl mb-8">
                  Official music videos, the complete 22-track official discography, and dynamic
                  Instagram reels stay directly connected across streaming and social platforms.
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-t border-b border-white/10">
                {ARTIST_STATS.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-xs text-[#A19E95] mb-1">{stat.label}</dt>
                    <dd className="font-display text-4xl font-bold text-[#F4F1EA] font-mono-tabular">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#C8C3B8]">
                  Soutenir l&apos;unité de production M48 Studio
                </span>
                <EngagementBar
                  target={{
                    targetId: 'section-studio',
                    targetType: 'section',
                    title: 'The Artist & Production Unit',
                  }}
                  stats={engagementMap['section-studio']}
                  onQuickGem={onQuickGem}
                />
              </div>
            </div>
          </div>

          {/* Official Social Pages: MIRV48 & Lakamura (Instagram, YouTube, Facebook) */}
          <div className="mt-14 pt-10 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-xs text-[#FF4B52] font-medium tracking-wide mb-1 drop-shadow-[0_1px_8px_rgba(10,10,11,0.95)]">
                  Réseaux officiels · MIRV48 &amp; Lakamura
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F4F1EA] drop-shadow-[0_2px_12px_rgba(10,10,11,0.9)]">
                  Instagram, YouTube &amp; Facebook
                </h3>
              </div>
              <p className="text-xs text-[#C8C3B8] font-mono-tabular drop-shadow-[0_1px_8px_rgba(10,10,11,0.95)]">
                Accès direct aux chaînes de l&apos;artiste et de Lakamura
              </p>
            </div>

            <div
              data-testid="social-channels-section"
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {ARTIST_SOCIAL_PROFILES.map((profile) => (
                <div
                  key={profile.id}
                  className="rounded-lg border border-white/10 bg-[#131316]/92 backdrop-blur-[1px] p-6 space-y-4"
                >
                  <div>
                    <p className="text-xs font-mono-tabular text-[#FF4B52] mb-1">
                      {profile.role}
                    </p>
                    <h4 className="font-display text-2xl font-bold uppercase tracking-tight text-[#F4F1EA]">
                      {profile.name}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {profile.channels.map((channel) => (
                      <a
                        key={`${profile.id}-card-${channel.platform}`}
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md border border-white/10 bg-[#0A0A0C]/90 hover:border-white/30 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {channel.platform === 'instagram' ? (
                            <InstagramColorIcon className="w-4 h-4 shrink-0" />
                          ) : channel.platform === 'youtube' ? (
                            <YouTubeColorIcon className="w-4 h-4 shrink-0" />
                          ) : (
                            <FacebookColorIcon className="w-4 h-4 shrink-0" />
                          )}
                          <span className="text-xs font-medium text-[#F4F1EA] truncate">
                            {channel.label}
                          </span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#A19E95] shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Community Gems Ledger */}
          <div
            data-testid="community-support-ledger"
            className="mt-14 pt-10 border-t border-white/10"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs text-[#FF4B52] font-medium tracking-wide mb-1">
                  Soutien communautaire en direct
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F4F1EA]">
                  Gemmes en direct
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-5 font-mono-tabular text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#F4F1EA]">
                  <Gem className="w-4 h-4 text-[#FF4B52]" aria-hidden="true" />
                  <strong data-testid="summary-total-gems">{supportSummary.totalGems}</strong>
                  <span className="text-[#A19E95]">Gemmes</span>
                </span>
              </div>
            </div>

            {supportFeed.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#131316]/85 p-6 text-xs text-[#A19E95]">
                Aucune gemme enregistrée pour le moment. Envoyez la première gemme sur n&apos;importe quelle rubrique, vidéo ou morceau.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {supportFeed.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-white/10 bg-[#131316]/90 p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F4F1EA] truncate">
                        {entry.supporterName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono-tabular font-semibold shrink-0 text-[#FF4B52]">
                        <Gem className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          +{entry.gemDelta} {entry.gemDelta > 1 ? 'Gemmes' : 'Gemme'}
                        </span>
                      </span>
                    </div>
                    <p className="text-xs text-[#A19E95] truncate">{entry.targetTitle}</p>
                    {entry.message && (
                      <p className="text-xs text-[#E5E0D5] italic line-clamp-2">
                        &ldquo;{entry.message}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Dates & Release Alerts */}
      <section
        id="dates"
        aria-labelledby="dates-heading"
        className="scroll-mt-16 border-b border-white/10 bg-[#0D0D0F]/45 py-16 lg:py-20"
      >
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="text-xs text-[#DC141C] font-medium tracking-wide mb-2">
            Prochaine charge
          </p>
          <h2
            id="dates-heading"
            className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F4F1EA] mb-4"
          >
            Next Live Dates <span className="text-[#DC141C]">Soon</span>
          </h2>
          <p className="text-sm text-[#A19E95] mb-6 max-w-lg mx-auto">
            Get first access to upcoming live shows, private listening sessions, and new studio
            drops.
          </p>

          <div className="flex justify-center mb-8">
            <EngagementBar
              target={{
                targetId: 'section-dates',
                targetType: 'section',
                title: 'Next Live Dates & Alerts',
              }}
              stats={engagementMap['section-dates']}
              onQuickGem={onQuickGem}
            />
          </div>

          <form onSubmit={handleAlertSubmit} className="max-w-md mx-auto space-y-4 text-left">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="release-alert-email" className="sr-only">
                Email address for release and live date alerts
              </label>
              <input
                id="release-alert-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 px-4 py-2.5 rounded-md border border-white/15 bg-[#131316] text-sm text-[#F4F1EA] placeholder:text-[#6B6860] focus:outline-none focus:border-[#DC141C]"
              />
              <button
                type="submit"
                disabled={submittingAlert}
                className="px-5 py-2.5 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submittingAlert ? 'Joining...' : 'Join List'}
              </button>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#A19E95] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#DC141C]"
              />
              <span>
                I agree to receive release and concert updates from M48 Studio. One-click opt-out.
              </span>
            </label>

            {alertError && (
              <p role="alert" className="text-xs text-[#FCA5A5]">
                {alertError}
              </p>
            )}
            {alertMessage && (
              <p role="status" className="text-xs text-[#86EFAC]">
                {alertMessage}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Quiet Footer with Connected Channels */}
      <footer className="bg-[#0A0A0B]/35 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#A19E95]">
          <a href="#top" className="font-display text-lg font-bold text-[#F4F1EA]">
            M<span className="text-[#DC141C] mx-0.5" aria-hidden="true">•</span>48
          </a>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#clips" className="hover:text-[#F4F1EA] transition-colors">
              Clips
            </a>
            <a href="#releases" className="hover:text-[#F4F1EA] transition-colors">
              Releases
            </a>
            <a href="#reels" className="hover:text-[#F4F1EA] transition-colors">
              Reels
            </a>
            <a href="#studio" className="hover:text-[#F4F1EA] transition-colors">
              Studio
            </a>
            <a href="#dates" className="hover:text-[#F4F1EA] transition-colors">
              Updates
            </a>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              YouTube
            </a>
            <a
              href={SPOTIFY_ARTIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Spotify
            </a>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Instagram
            </a>
            <a
              href={LAKAMURA_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Lakamura IG
            </a>
            <a
              href={LAKAMURA_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Lakamura YT
            </a>
          </div>
          <p className="font-mono-tabular">© 2026 M48 Studio</p>
        </div>
      </footer>
    </>
  );
}
