import { useState } from 'react';
import { ExternalLink, Youtube } from 'lucide-react';
import {
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_CLIPS,
  YOUTUBE_UPLOADS_PLAYLIST_ID,
} from '../data/showcaseData';
import type { EngagementTargetDoc, SupportTargetRef } from '../types/board';
import { buildYouTubeEmbedUrl } from '../utils/boardLogic';
import type { SparkleOrigin } from '../utils/gemEffects';
import { EngagementBar } from './EngagementBar';

interface YouTubeClipsSectionProps {
  engagementMap: Record<string, EngagementTargetDoc>;
  onQuickGem: (target: SupportTargetRef, origin: SparkleOrigin) => Promise<void> | void;
}

export function YouTubeClipsSection({
  engagementMap,
  onQuickGem,
}: YouTubeClipsSectionProps) {
  const [selectedClipId, setSelectedClipId] = useState<string>(YOUTUBE_CLIPS[0].id);
  const [showUploadsFeed, setShowUploadsFeed] = useState(false);

  const activeClip =
    YOUTUBE_CLIPS.find((c) => c.id === selectedClipId) ?? YOUTUBE_CLIPS[0];

  const youtubeEmbedSrc = showUploadsFeed
    ? buildYouTubeEmbedUrl(activeClip.youtubeVideoId, YOUTUBE_UPLOADS_PLAYLIST_ID)
    : buildYouTubeEmbedUrl(activeClip.youtubeVideoId);

  const sectionTarget: SupportTargetRef = {
    targetId: 'section-clips',
    targetType: 'section',
    title: 'Latest Clip & YouTube Channel',
  };

  return (
    <section
      id="clips"
      aria-labelledby="clips-heading"
      className="scroll-mt-16 border-b border-white/10 bg-[#0D0D0F]/45 py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs text-[#FF4B52] font-medium tracking-wide mb-1.5 drop-shadow-[0_1px_8px_rgba(10,10,11,0.95)]">
              Le baroud · @mirv48music
            </p>
            <h2
              id="clips-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F1EA] drop-shadow-[0_2px_12px_rgba(10,10,11,0.9)]"
            >
              Latest Clip &amp; YouTube Channel
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <EngagementBar
              target={sectionTarget}
              stats={engagementMap[sectionTarget.targetId]}
              onQuickGem={onQuickGem}
            />

            <button
              type="button"
              onClick={() => setShowUploadsFeed((prev) => !prev)}
              className={`px-3.5 py-2 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showUploadsFeed
                  ? 'border-[#DC141C] bg-[#DC141C] text-white'
                  : 'border-white/15 bg-[#131316]/90 text-[#C8C3B8] hover:text-[#F4F1EA]'
              }`}
            >
              {showUploadsFeed ? 'Viewing Channel Uploads' : 'Channel Uploads Feed'}
            </button>

            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#DC141C] hover:bg-[#B81016] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Youtube className="w-4 h-4" aria-hidden="true" />
              <span>YouTube Channel</span>
            </a>
          </div>
        </div>

        <div className="rounded-lg overflow-hidden border border-white/10 bg-[#131316]/90 backdrop-blur-[1px]">
          {/* Direct YouTube Embed Player */}
          <div className="aspect-video w-full bg-[#0A0A0B]">
            <iframe
              data-testid="youtube-latest-embed"
              title={
                showUploadsFeed
                  ? 'MIRV48 YouTube Channel Uploads'
                  : activeClip.title
              }
              src={youtubeEmbedSrc}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          {/* Active Clip Info Bar */}
          <div className="p-6 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono-tabular text-[#DC141C] mb-1">
                {showUploadsFeed
                  ? 'Official YouTube Channel Playlist · UCNLrkJhiaNR24ikmOmntxCw'
                  : `${activeClip.kicker} · ${activeClip.director} · ${activeClip.duration}`}
              </p>
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#F4F1EA]">
                {showUploadsFeed ? 'MIRV48 — Latest Channel Uploads' : activeClip.title}
              </h3>
              <p className="text-xs text-[#A19E95] mt-1">{activeClip.synopsis}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto shrink-0">
              <EngagementBar
                target={{
                  targetId: activeClip.id,
                  targetType: 'clip',
                  title: activeClip.title,
                }}
                stats={engagementMap[activeClip.id]}
                onQuickGem={onQuickGem}
              />

              <a
                href={showUploadsFeed ? YOUTUBE_CHANNEL_URL : activeClip.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-white/20 hover:bg-white/5 text-xs font-semibold text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#DC141C]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Official Clips Selector Strip */}
          <div className="px-6 py-4 border-t border-white/10 bg-[#0F0F12]">
            <p className="text-xs text-[#A19E95] mb-3">
              Select an official music video from the channel:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {YOUTUBE_CLIPS.map((clip) => {
                const isActive = !showUploadsFeed && clip.id === activeClip.id;
                return (
                  <div
                    key={clip.id}
                    className={`rounded-md border p-3 transition-colors flex flex-col justify-between gap-2.5 ${
                      isActive
                        ? 'border-[#DC141C] bg-[#DC141C]/15 text-[#F4F1EA]'
                        : 'border-white/10 bg-[#131316] text-[#C8C3B8] hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowUploadsFeed(false);
                        setSelectedClipId(clip.id);
                      }}
                      className="text-left w-full cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#F4F1EA] truncate">{clip.title}</p>
                      <p className="text-[11px] font-mono-tabular text-[#A19E95] mt-0.5">
                        {clip.kicker} · {clip.duration}
                      </p>
                    </button>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                      <EngagementBar
                        compact
                        target={{
                          targetId: clip.id,
                          targetType: 'clip',
                          title: clip.title,
                        }}
                        stats={engagementMap[clip.id]}
                        onQuickGem={onQuickGem}
                      />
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
