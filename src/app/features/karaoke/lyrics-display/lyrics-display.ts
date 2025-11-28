import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LyricSegment } from '../../../core/models/karaoke.models';

@Component({
  selector: 'app-lyrics-display',
  imports: [DecimalPipe],
  template: `
    <section class="rounded-3xl border border-white/5 bg-slate-900/70 p-6 shadow-lg shadow-slate-900/50 backdrop-blur">
      <header class="mb-4 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Lyrics</p>
          <h3 class="text-xl font-semibold text-white">Karaoke view</h3>
        </div>
        @if (segments().length > 0) {
          <span class="text-xs text-slate-400">{{ filenameLabel() }}</span>
        }
      </header>

      @if (segments().length === 0) {
        <p class="text-sm text-slate-400">Upload a file to generate synced lyrics.</p>
      }

      <div class="space-y-4">
        @for (segment of segments(); track segment.start) {
          <article
            class="rounded-2xl border border-transparent px-4 py-3 transition"
            [class.border-rose-400/60]="segment === activeSegment()"
            [class.bg-white/5]="segment === activeSegment()"
          >
            <p class="text-xs uppercase tracking-[0.3em] text-slate-500">
              {{ segment.start | number:'1.0-1' }}s — {{ segment.end | number:'1.0-1' }}s
            </p>
            <p class="mt-2 text-lg font-semibold text-white">
              @for (word of segment.words; track word.start) {
                <span
                  class="transition"
                  [class.text-rose-300]="isActiveWord(word.start, word.end)"
                >
                  {{ word.text }}
                </span>
              }
            </p>
          </article>
        }
      </div>
    </section>
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LyricsDisplay {
  readonly segments = input<LyricSegment[]>([]);
  readonly currentTime = input(0);
  readonly metadata = input<Record<string, unknown> | null>(null);

  protected readonly activeSegment = computed(() =>
    this.segments().find((segment) => this.timeWithin(segment.start, segment.end)) ?? null,
  );

  protected readonly filenameLabel = computed(() => {
    const meta = this.metadata();
    const raw = (meta?.['original_filename'] ?? meta?.['filename']) as string | undefined;
    return raw ?? 'Unknown track';
  });

  protected isActiveWord(start: number, end: number): boolean {
    return this.timeWithin(start, end);
  }

  private timeWithin(start: number, end: number): boolean {
    const now = this.currentTime();
    return now >= start && now <= end;
  }
}
