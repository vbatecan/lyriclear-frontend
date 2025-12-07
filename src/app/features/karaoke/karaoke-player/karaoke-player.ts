import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-karaoke-player',
  imports: [DecimalPipe],
  template: `
    <section class="rounded-3xl border border-white/5 bg-linear-to-br from-slate-900 to-slate-950 p-6 shadow-xl shadow-indigo-900/40">
      <header class="mb-4 flex flex-col gap-1">
        <p class="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Playback</p>
        <h3 class="text-xl font-semibold text-white">Instrumental preview</h3>
        @if (!ready()) {
          <span class="text-sm text-slate-400">Processing needs to finish before playback becomes available.</span>
        }
      </header>

      @if (ready() && instrumentalUrl(); as src) {
        <div class="space-y-4">
          <audio
            class="w-full"
            controls
            preload="none"
            (timeupdate)="handleTimeChange($event)"
            (seeking)="handleTimeChange($event)"
          >
            <source [src]="src" type="audio/wav" />
            Your browser does not support the audio element.
          </audio>

          <div class="flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span>Current time: {{ currentTime() | number:'1.0-1' }}s</span>

            <button
              class="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-rose-500 to-pink-500 px-4 py-2 text-xs font-semibold text-white transition hover:from-rose-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              (click)="fullscreenToggle.emit()"
              type="button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor">
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              </svg>
              Fullscreen Karaoke
            </button>

            @if (vocalsUrl(); as vocals) {
              <a
                class="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                [href]="vocals"
                target="_blank"
                rel="noreferrer"
              >
                Download vocals
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="currentColor">
                  <path d="M12 16a1 1 0 0 1-.707-.293l-4-4 1.414-1.414L11 12.586V4h2v8.586l2.293-2.293 1.414 1.414-4 4A1 1 0 0 1 12 16z" />
                  <path d="M5 18h14v2H5z" />
                </svg>
              </a>
            }
          </div>
        </div>
      } @else {
        <div class="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-sm text-slate-400">
          Upload a song and wait for processing to enable playback.
        </div>
      }
    </section>
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KaraokePlayer {
  readonly instrumentalUrl = input<string | null>(null);
  readonly vocalsUrl = input<string | null>(null);
  readonly ready = input(false);
  readonly currentTime = input(0);

  readonly timeChange = output<number>();
  readonly fullscreenToggle = output<void>();

  protected handleTimeChange(event: Event): void {
    const element = event.target as HTMLAudioElement;
    this.timeChange.emit(element.currentTime);
  }
}
