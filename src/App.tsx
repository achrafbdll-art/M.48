import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PaintSplatterBackground } from './components/PaintSplatterBackground';
import { ShowcaseSections } from './components/ShowcaseSections';
import { YouTubeClipsSection } from './components/YouTubeClipsSection';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { ensureUserProfile, saveUserReleaseAlert } from './services/boardService';
import { audioPreview, type PlaybackState } from './utils/audioPreview';

function WorkspaceApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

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

          <YouTubeClipsSection />

          <ShowcaseSections
            activeTrackId={playback.activeTrackId}
            isPlaying={playback.isPlaying}
            playbackProgress={playback.progress}
            currentTimeSec={playback.currentTimeSec}
            durationSec={playback.durationSec}
            isSignedIn={Boolean(user)}
            onToggleTrack={(trackId, bpm) => audioPreview.toggleTrack(trackId, bpm)}
            onSaveAlert={handleSaveAlert}
          />
        </main>
      </div>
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
