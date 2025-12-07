import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { firstValueFrom, interval, of, Subscription } from 'rxjs';
import { catchError, startWith, switchMap } from 'rxjs/operators';

import { LyricSegment, ProcessingStatus } from '../../../core/models/karaoke.models';
import { KaraokeApi } from '../../../core/services/karaoke-api';
import { FullscreenLyrics } from '../fullscreen-lyrics/fullscreen-lyrics';
import { KaraokePlayer } from '../karaoke-player/karaoke-player';
import { LyricsDisplay } from '../lyrics-display/lyrics-display';
import { ProgressPanel } from '../progress-panel/progress-panel';
import { UploadPanel } from '../upload-panel/upload-panel';

@Component({
  selector: 'app-karaoke-page',
  imports: [UploadPanel, ProgressPanel, LyricsDisplay, KaraokePlayer, FullscreenLyrics],
  templateUrl: './karaoke-page.html',
  styleUrl: './karaoke-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KaraokePage {
  private readonly api = inject(KaraokeApi);
  private readonly destroyRef = inject(DestroyRef);
  private pollingSub: Subscription | null = null;

  readonly isUploading = signal(false);
  readonly jobId = signal<string | null>(null);
  readonly status = signal<ProcessingStatus | null>(null);
  readonly lyrics = signal<LyricSegment[]>([]);
  readonly metadata = signal<Record<string, unknown> | null>(null);
  readonly currentTime = signal(0);
  readonly error = signal<string | null>(null);
  readonly isFullscreen = signal(false);

  readonly isReady = computed(() => this.status()?.stage === 'complete' && this.lyrics().length > 0);
  readonly instrumentalUrl = computed(() => {
    const id = this.jobId();
    return id ? this.api.instrumentalStreamUrl(id) : null;
  });
  readonly vocalsUrl = computed(() => {
    const id = this.jobId();
    return id ? this.api.vocalsStreamUrl(id) : null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopPolling());

    // Listen to fullscreen changes (including ESC key)
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        this.isFullscreen.set(false);
      }
    });
  }

  async handleUpload(file: File): Promise<void> {
    this.isUploading.set(true);
    this.error.set(null);
    this.lyrics.set([]);
    try {
      const upload = await firstValueFrom(this.api.uploadAudio(file));
      this.jobId.set(upload.job_id);
      await this.startProcessing(upload.job_id);
    } catch (err) {
      this.error.set(this.describeError(err));
    } finally {
      this.isUploading.set(false);
    }
  }

  handleTimeUpdate(time: number): void {
    this.currentTime.set(time);
  }

  toggleFullscreen(): void {
    if (!this.isFullscreen()) {
      this.enterFullscreen();
    } else {
      this.exitFullscreen();
    }
  }

  private enterFullscreen(): void {
    const element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen();
    }
    this.isFullscreen.set(true);
  }

  private exitFullscreen(): void {
    if (document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen();
    }
    this.isFullscreen.set(false);
  }

  private async startProcessing(jobId: string): Promise<void> {
    try {
      const response = await firstValueFrom(this.api.processJob(jobId));
      this.status.set(response.status);
      this.startPolling(jobId);
    } catch (err) {
      this.error.set(this.describeError(err));
    }
  }

  private startPolling(jobId: string): void {
    this.stopPolling();
    this.pollingSub = interval(2500)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.api.fetchStatus(jobId).pipe(
            catchError((err) => {
              this.error.set(this.describeError(err));
              return of(null);
            }),
          ),
        ),
      )
      .subscribe(async (status) => {
        if (!status) {
          return;
        }

        this.status.set(status);

        if (status.stage === 'complete') {
          this.stopPolling();
          await this.loadLyrics(jobId);
        }

        if (status.error) {
          this.error.set(status.error ?? 'Processing failed');
        }
      });
  }

  private async loadLyrics(jobId: string): Promise<void> {
    try {
      const response = await firstValueFrom(this.api.fetchLyrics(jobId));
      this.lyrics.set(response.payload.segments);
      this.metadata.set(response.payload.metadata);
    } catch (err) {
      this.error.set(this.describeError(err));
    }
  }

  private stopPolling(): void {
    this.pollingSub?.unsubscribe();
    this.pollingSub = null;
  }

  private describeError(error: unknown): string {
    if (error && typeof error === 'object' && 'error' in error) {
      const payload = (error as { error?: unknown }).error;
      if (typeof payload === 'string') {
        return payload;
      }
      if (payload && typeof payload === 'object' && 'detail' in payload) {
        return String((payload as { detail?: unknown }).detail ?? 'Request failed');
      }
    }
    return 'Something went wrong. Please try again.';
  }
}
