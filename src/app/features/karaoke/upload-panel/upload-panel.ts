import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-upload-panel',
  imports: [],
  template: `
    <section class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-rose-500/10 backdrop-blur">
      <header class="mb-4 flex flex-col gap-1">
        <p class="text-sm font-semibold uppercase tracking-[0.3em] text-rose-300">Step 1</p>
        <h2 class="text-2xl font-semibold text-white">Upload your track</h2>
        <p class="text-sm text-slate-300">Supported formats: MP3, WAV, or OPUS up to 80&nbsp;MB.</p>
      </header>

      <label
        class="mb-4 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-rose-200/40 bg-slate-900/80 px-6 py-10 text-center transition hover:border-rose-400/70 hover:bg-slate-900"
      >
        <input
          type="file"
          class="sr-only"
          accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/opus,audio/ogg,application/ogg"
          (change)="onFileSelected($event)"
        />
        <div class="flex items-center gap-3 text-lg font-medium text-white">
          <span class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 text-rose-200">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-6 w-6" fill="currentColor">
              <path d="M12 16a1 1 0 0 1-.707-.293l-4-4 1.414-1.414L11 12.586V4h2v8.586l2.293-2.293 1.414 1.414-4 4A1 1 0 0 1 12 16z" />
              <path d="M5 18h14v2H5z" />
            </svg>
          </span>
          Drag & drop or browse
        </div>
        <p class="text-sm text-slate-400">{{ selectedName() ?? 'No file chosen yet' }}</p>
      </label>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-sm text-rose-200" role="status">
          @if (statusText(); as text) {
            {{ text }}
          }
        </div>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-full bg-linear-to-r from-rose-500 via-fuchsia-500 to-indigo-500 px-6 py-2 text-sm font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
          (click)="emitUpload()"
          [disabled]="!canUpload()"
        >
          {{ uploading() ? 'Uploading…' : 'Process track' }}
        </button>
      </div>
    </section>
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadPanel {
  readonly uploading = input(false);
  readonly fileSelected = output<File>();

  protected readonly selectedFile = signal<File | null>(null);
  protected readonly statusText = signal<string | null>(null);

  protected readonly selectedName = computed(() => this.selectedFile()?.name ?? null);
  protected readonly canUpload = computed(() => Boolean(this.selectedFile()) && !this.uploading());

  protected onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.item(0) ?? null;
    if (!file) {
      this.selectedFile.set(null);
      this.statusText.set('Please choose an audio file.');
      return;
    }

    if (!file.type.startsWith('audio/')) {
      this.selectedFile.set(null);
      this.statusText.set('File must be an audio track.');
      return;
    }

    this.selectedFile.set(file);
    this.statusText.set('Ready to upload.');
  }

  protected emitUpload(): void {
    const file = this.selectedFile();
    if (!file || this.uploading()) {
      return;
    }
    this.statusText.set('Uploading…');
    this.fileSelected.emit(file);
  }
}
