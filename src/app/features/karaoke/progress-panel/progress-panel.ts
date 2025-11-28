import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProcessingStatus } from '../../../core/models/karaoke.models';

@Component({
  selector: 'app-progress-panel',
  imports: [],
  template: `
    <section class="rounded-3xl border border-white/5 bg-slate-900/80 p-6 shadow-xl shadow-indigo-900/30 backdrop-blur">
      <header class="mb-6 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Status</p>
          <h3 class="text-xl font-semibold text-white">Processing timeline</h3>
        </div>
        @if (jobId(); as currentId) {
          <span class="rounded-full bg-white/10 px-4 py-1 text-xs font-mono text-slate-200">ID {{ currentId.slice(0, 8) }}</span>
        }
      </header>

      <div class="space-y-4">
        <div>
          <div class="flex items-center justify-between text-sm text-slate-300">
            <span>{{ statusMessage() }}</span>
            <span>{{ percent() }}%</span>
          </div>
          <div class="mt-2 h-3 rounded-full bg-white/5">
            <div
              class="h-full rounded-full bg-linear-to-r from-rose-500 via-fuchsia-500 to-indigo-500 transition-[width] duration-500"
              [style.width.%]="percent()"
            ></div>
          </div>
        </div>

        @if (status()?.error; as detail) {
          <div class="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {{ detail }}
          </div>
        }

        <ul class="space-y-3 text-sm text-slate-400">
          @for (item of timeline(); track item.stage) {
            <li class="flex items-center gap-3">
              <span
                class="flex h-2.5 w-2.5 rounded-full"
                [class.bg-emerald-400]="item.complete"
                [class.bg-slate-600]="!item.complete"
              ></span>
              <span class="text-slate-200">{{ item.label }}</span>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressPanel {
  readonly status = input<ProcessingStatus | null>(null);
  readonly jobId = input<string | null>(null);

  protected readonly percent = computed(() => this.status()?.percent ?? 0);
  protected readonly statusMessage = computed(() => this.status()?.message ?? 'Waiting for upload …');

  protected readonly timeline = computed(() => {
    const currentStage = this.status()?.stage ?? 'pending';
    const order = ['pending', 'uploading', 'separating', 'transcribing', 'syncing', 'complete'];
    return order.map((stage) => ({
      stage,
      label: stage.charAt(0).toUpperCase() + stage.slice(1),
      complete: order.indexOf(stage) <= order.indexOf(currentStage),
    }));
  });
}
