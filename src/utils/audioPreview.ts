import { RELEASES } from '../data/showcaseData';

export interface PlaybackState {
  activeTrackId: string | null;
  isPlaying: boolean;
  progress: number;
  currentTimeSec: number;
  durationSec: number;
  sourceMode: 'real' | 'studio';
}

type PlaybackListener = (state: PlaybackState) => void;

class StudioAudioPreview {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private progressTimerId: number | null = null;
  private activeTrackId: string | null = null;
  private isPlaying = false;
  private step = 0;
  private progress = 0;
  private currentTimeSec = 0;
  private durationSec = 30;
  private sourceMode: 'real' | 'studio' = 'real';
  private listeners = new Set<PlaybackListener>();

  subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private getSnapshot(): PlaybackState {
    return {
      activeTrackId: this.activeTrackId,
      isPlaying: this.isPlaying,
      progress: this.progress,
      currentTimeSec: this.currentTimeSec,
      durationSec: this.durationSec,
      sourceMode: this.sourceMode,
    };
  }

  private emit() {
    const payload = this.getSnapshot();
    this.listeners.forEach((fn) => fn(payload));
  }

  toggleTrack(
    trackId: string,
    bpm = 136,
    audioUrl?: string,
    fallbackAudioUrl?: string
  ) {
    if (this.activeTrackId === trackId && this.isPlaying) {
      this.stop();
      return;
    }

    const release = RELEASES.find((r) => r.id === trackId);
    const primaryUrl = audioUrl ?? release?.audioPreviewUrl;
    const secondaryUrl = fallbackAudioUrl ?? release?.fallbackAudioUrl;

    this.stop(false);
    this.activeTrackId = trackId;
    this.isPlaying = true;
    this.step = 0;
    this.progress = 0;
    this.currentTimeSec = 0;
    this.durationSec = 30;

    if (primaryUrl) {
      this.sourceMode = 'real';
      this.emit();
      void this.playRealAudio(trackId, primaryUrl, secondaryUrl, bpm);
      return;
    }

    if (secondaryUrl) {
      this.sourceMode = 'real';
      this.emit();
      void this.playRealAudio(trackId, secondaryUrl, undefined, bpm);
      return;
    }

    this.sourceMode = 'studio';
    this.emit();
    this.startSynthFallback(bpm);
  }

  private async playRealAudio(
    trackId: string,
    url: string,
    fallbackUrl: string | undefined,
    bpm: number
  ) {
    try {
      if (!this.audio) {
        this.audio = new Audio();
        this.audio.preload = 'auto';
      }

      const audio = this.audio;
      this.detachAudioHandlers();

      const onTimeUpdate = () => {
        if (this.activeTrackId !== trackId || !this.isPlaying) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30;
        this.durationSec = Math.round(dur);
        this.currentTimeSec = Math.floor(audio.currentTime);
        this.progress = Math.min(100, (audio.currentTime / dur) * 100);
        this.emit();
      };

      const onEnded = () => {
        if (this.activeTrackId !== trackId) return;
        this.stop();
      };

      const onError = () => {
        if (this.activeTrackId !== trackId || !this.isPlaying) return;
        if (fallbackUrl) {
          void this.playRealAudio(trackId, fallbackUrl, undefined, bpm);
        } else {
          this.sourceMode = 'studio';
          this.emit();
          this.startSynthFallback(bpm);
        }
      };

      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onError);
      (audio as HTMLAudioElement & { _cleanup?: () => void })._cleanup = () => {
        audio.removeEventListener('timeupdate', onTimeUpdate);
        audio.removeEventListener('ended', onEnded);
        audio.removeEventListener('error', onError);
      };

      audio.src = url;
      audio.currentTime = 0;
      await audio.play();
    } catch {
      if (this.activeTrackId !== trackId || !this.isPlaying) return;
      if (fallbackUrl) {
        void this.playRealAudio(trackId, fallbackUrl, undefined, bpm);
      } else {
        this.sourceMode = 'studio';
        this.emit();
        this.startSynthFallback(bpm);
      }
    }
  }

  private detachAudioHandlers() {
    if (!this.audio) return;
    const target = this.audio as HTMLAudioElement & { _cleanup?: () => void };
    target._cleanup?.();
    target._cleanup = undefined;
  }

  private startSynthFallback(bpm: number) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        this.startProgressOnly();
        return;
      }
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const stepMs = Math.round((60 / bpm / 2) * 1000);
      this.triggerStep();
      this.timerId = window.setInterval(() => {
        this.step = (this.step + 1) % 16;
        this.triggerStep();
      }, stepMs);

      this.startProgressOnly();
    } catch {
      this.startProgressOnly();
    }
  }

  private startProgressOnly() {
    const started = Date.now();
    const durationMs = 20000;
    this.durationSec = 20;
    this.progressTimerId = window.setInterval(() => {
      const elapsed = Date.now() - started;
      this.currentTimeSec = Math.floor(elapsed / 1000);
      this.progress = Math.min(100, (elapsed / durationMs) * 100);
      if (elapsed >= durationMs) {
        this.stop();
      } else {
        this.emit();
      }
    }, 150);
  }

  private getPitchOffset(trackId: string | null): number {
    if (!trackId) return 1;
    let hash = 0;
    for (let i = 0; i < trackId.length; i++) {
      hash = (hash * 31 + trackId.charCodeAt(i)) % 12;
    }
    const semitones = (hash % 7) - 3;
    return Math.pow(2, semitones / 12);
  }

  private triggerStep() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const pitch = this.getPitchOffset(this.activeTrackId);

    if (this.step === 0 || this.step === 6 || this.step === 10 || this.step === 14) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = (this.step === 10 ? 60 : this.step === 14 ? 56 : 50) * pitch;
      osc.frequency.setValueAtTime(baseFreq * 1.85, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    if (this.step % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(7200, now);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  stop(shouldEmit = true) {
    if (this.audio) {
      this.detachAudioHandlers();
      this.audio.pause();
      this.audio.removeAttribute('src');
    }
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.progressTimerId !== null) {
      clearInterval(this.progressTimerId);
      this.progressTimerId = null;
    }
    this.isPlaying = false;
    this.progress = 0;
    this.currentTimeSec = 0;
    if (shouldEmit) {
      this.emit();
    }
  }
}

export const audioPreview = new StudioAudioPreview();
