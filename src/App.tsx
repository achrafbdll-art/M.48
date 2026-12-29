import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GemSparkleOverlay } from './components/GemSparkleOverlay';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PaintSplatterBackground } from './components/PaintSplatterBackground';
import { ShowcaseSections } from './components/ShowcaseSections';
import { YouTubeClipsSection } from './components/YouTubeClipsSection';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { ensureUserProfile, saveUserReleaseAlert } from './services/boardService';
import {
  sendVisitorGem,
  subscribeToEngagement,
} from './services/engagementService';
import type {
  EngagementTargetDoc,
  SupportEntryDoc,
  SupportTargetRef,
} from './types/board';
import { audioPreview, type PlaybackState } from './utils/audioPreview';
import {
  createSparkleBurst,
  playGemSparkleSound,
  type SparkleBurst,
  type SparkleIntensity,
  type SparkleOrigin,
} from './utils/gemEffects';

function WorkspaceApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [engagementMap, setEngagementMap] = useState<Record<string, EngagementTargetDoc>>({});
  const [supportFeed, setSupportFeed] = useState<SupportEntryDoc[]>([]);
  const [sparkles, setSparkles] = useState<SparkleBurst[]>([]);
  const sparkleTimersRef = useRef<number[]>([]);
  const burstCounterRef = useRef(0);

  const [playback, setPlayback] = useState<PlaybackState>({
    activeTrackId: null,
    isPlaying: false,
    progress: 0,
    currentTimeSec: 0,
    durationSec: 30,
    sourceMode: 'real',
  });

  useEffect(() => {
    return audioPreview.subscribe(setPlayback);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void ensureUserProfile(nextUser);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = subscribeToEngagement({
      onTargets: setEngagementMap,
      onFeed: setSupportFeed,
    });
    return unsub;
  }, []);

  useEffect(() => {
    return () => {
      sparkleTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      sparkleTimersRef.current = [];
    };
  }, []);

  const triggerSparkleFx = useCallback(
    (origin: SparkleOrigin, intensity: SparkleIntensity) => {
      playGemSparkleSound(intensity);
      burstCounterRef.current += 1;
      const burst = createSparkleBurst(
        origin,
        intensity,
        Date.now() + burstCounterRef.current * 97
      );

      setSparkles((prev) => [...prev.slice(-10), burst]);

      const timerId = window.setTimeout(() => {
        setSparkles((prev) => prev.filter((item) => item.id !== burst.id));
        sparkleTimersRef.current = sparkleTimersRef.current.filter((id) => id !== timerId);
      }, 1150);
      sparkleTimersRef.current.push(timerId);
    },
    []
  );

  const defaultSupporterName =
    user?.displayName || user?.email?.split('@')[0] || 'Visiteur M48';

  const handleQuickGem = useCallback(
    async (target: SupportTargetRef, origin: SparkleOrigin) => {
      triggerSparkleFx(origin, 'gem');

      setEngagementMap((prev) => {
        const existing = prev[target.targetId];
        return {
          ...prev,
          [target.targetId]: {
            targetId: target.targetId,
            targetType: target.targetType,
            title: target.title,
            gemsCount: (existing?.gemsCount ?? 0) + 1,
            usdTotal: existing?.usdTotal ?? 0,
            supportersCount: (existing?.supportersCount ?? 0) + 1,
          },
        };
      });

      await sendVisitorGem(target, user?.uid ?? null, defaultSupporterName);
    },
    [triggerSparkleFx, user?.uid, defaultSupporterName]
  );

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch {
      // Sign-in popup closed or cancelled by user
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleSaveAlert = async (email: string) => {
    if (user) {
      await saveUserReleaseAlert(user.uid, email);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-[#F4F1EA]">
      <PaintSplatterBackground />

      <div className="relative z-10">
        <Header
          user={user}
          authLoading={!authReady}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
        />

        <main>
          <HeroSection
            isPlayingFeatured={playback.isPlaying && playback.activeTrackId === 'wa3ra'}
            onToggleFeaturedPlay={() => audioPreview.toggleTrack('wa3ra', 138)}
          />

          <YouTubeClipsSection
            engagementMap={engagementMap}
            onQuickGem={handleQuickGem}
          />

          <ShowcaseSections
            activeTrackId={playback.activeTrackId}
            isPlaying={playback.isPlaying}
            playbackProgress={playback.progress}
            currentTimeSec={playback.currentTimeSec}
            durationSec={playback.durationSec}
            isSignedIn={Boolean(user)}
            engagementMap={engagementMap}
            supportFeed={supportFeed}
            onToggleTrack={(trackId, bpm) => audioPreview.toggleTrack(trackId, bpm)}
            onSaveAlert={handleSaveAlert}
            onQuickGem={handleQuickGem}
          />
        </main>
      </div>

      <GemSparkleOverlay bursts={sparkles} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
