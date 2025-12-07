import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { LyricSegment } from '../../../core/models/karaoke.models';

type SegmentRole = 'previous' | 'active' | 'next';

interface DisplaySegment {
  segment: LyricSegment;
  role: SegmentRole;
  isLive: boolean;
}

@Component({
  selector: 'app-fullscreen-lyrics',
  imports: [],
  template: `
    <div class="fullscreen-container">
      <button
        class="exit-button"
        (click)="exitFullscreen.emit()"
        type="button"
        title="Exit fullscreen (ESC)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-6 w-6" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>

      <div class="lyrics-wrapper">
        @if (segments().length === 0) {
          <div class="waiting-message pulse">
            <p>Waiting for lyrics...</p>
          </div>
        } @else {
          <div class="lyrics-container">
            @for (item of windowSegments(); track item.segment.start) {
              <div
                class="lyric-line"
                [class.previous]="item.role === 'previous'"
                [class.active]="item.role === 'active'"
                [class.next]="item.role === 'next'"
                [class.pending]="item.role === 'active' && !item.isLive"
                [attr.data-segment-id]="item.segment.start"
              >
                @for (word of item.segment.words; track word.start) {
                  <span
                    class="word"
                    [class.highlighted]="item.isLive && isActiveWord(word.start, word.end)"
                  >
                    {{ word.text }}
                  </span>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .fullscreen-container {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
      overflow: hidden;
    }

    .fullscreen-container::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      right: -50%;
      bottom: -50%;
      background:
        radial-gradient(circle at 20% 30%, rgba(244, 114, 182, 0.15), transparent 50%),
        radial-gradient(circle at 80% 70%, rgba(129, 140, 248, 0.15), transparent 50%);
      animation: float 20s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      50% { transform: translate(20px, 20px) rotate(2deg); }
    }

    .exit-button {
      position: absolute;
      top: 2rem;
      right: 2rem;
      z-index: 10000;
      padding: 0.75rem;
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    }

    .exit-button:hover {
      background: rgba(239, 68, 68, 0.8);
      color: white;
      transform: scale(1.1);
      border-color: rgba(239, 68, 68, 0.5);
    }

    .lyrics-wrapper {
      position: relative;
      max-width: 90vw;
      padding: 4rem 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      perspective: 1200px;
    }

    .lyrics-container {
      position: relative;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
      transform-style: preserve-3d;
    }

    .lyric-line {
      font-size: 3rem;
      font-weight: 700;
      line-height: 1.4;
      letter-spacing: 0.02em;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      transform-origin: center;
      transform-style: preserve-3d;
      will-change: transform, opacity, font-size, color;
      transition:
        transform 0.85s cubic-bezier(0.22, 0.61, 0.36, 1),
        color 0.45s ease,
        letter-spacing 0.45s ease,
        opacity 0.6s ease;
      position: relative;
    }

    .lyric-line.previous {
      color: rgba(255, 255, 255, 0.35);
      font-size: 2rem;
      opacity: 0.55;
      transform: translateY(-20px) translateZ(-140px) rotateX(18deg);
      filter: blur(0.5px);
    }

    .lyric-line.active {
      color: #ffffff;
      font-size: 4rem;
      transform: translateZ(60px) scale(1.05);
      letter-spacing: 0.04em;
    }

    .lyric-line.active.pending {
      color: rgba(255, 255, 255, 0.7);
      text-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
    }

    .lyric-line.active::after {
      content: '';
      position: absolute;
      left: -10%;
      right: -10%;
      top: 0;
      bottom: 0;
      background: linear-gradient(120deg, transparent 30%, rgba(251, 191, 36, 0.15) 45%, transparent 60%);
      transform: translateX(-60%) skewX(-10deg);
      animation: lyric-sweep 1.8s ease-out infinite;
      pointer-events: none;
    }

    .lyric-line.next {
      color: rgba(255, 255, 255, 0.35);
      font-size: 2rem;
      opacity: 0.55;
      transform: translateY(20px) translateZ(-140px) rotateX(-18deg);
      filter: blur(0.5px);
    }

    .word {
      display: inline-block;
      margin: 0 0.3em;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .lyric-line.active .word.highlighted {
      color: #fbbf24;
      transform: scale(1.15);
      text-shadow:
        0 0 20px rgba(251, 191, 36, 0.6),
        0 0 40px rgba(251, 191, 36, 0.4),
        0 4px 20px rgba(0, 0, 0, 0.5);
      animation: glow 0.6s ease-in-out;
    }

    @keyframes glow {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.3); }
    }

    @keyframes lyric-sweep {
      0% { transform: translateX(-70%) skewX(-10deg); opacity: 0; }
      10% { opacity: 1; }
      60% { transform: translateX(70%) skewX(-10deg); opacity: 0.5; }
      100% { transform: translateX(120%) skewX(-10deg); opacity: 0; }
    }

    .waiting-message {
      font-size: 2.5rem;
      color: rgba(255, 255, 255, 0.5);
      font-weight: 600;
    }

    .pulse {
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.5; }
      50% { opacity: 1; }
    }

    @media (max-width: 768px) {
      .lyric-line.previous,
      .lyric-line.next {
        font-size: 1.5rem;
      }

      .lyric-line.active {
        font-size: 2.5rem;
      }

      .waiting-message {
        font-size: 2rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FullscreenLyrics {
  readonly segments = input<LyricSegment[]>([]);
  readonly currentTime = input(0);
  readonly exitFullscreen = output<void>();

  protected readonly activeSegmentIndex = computed(() => {
    const segments = this.segments();
    const activeIndex = segments.findIndex((segment) => this.timeWithin(segment.start, segment.end));

    // If no active segment, find the closest upcoming or most recent segment
    if (activeIndex < 0) {
      const currentTime = this.currentTime();
      // Find the last segment that has passed
      let lastPassedIndex = -1;
      for (let i = segments.length - 1; i >= 0; i--) {
        if (segments[i].end < currentTime) {
          lastPassedIndex = i;
          break;
        }
      }
      if (lastPassedIndex >= 0) {
        return lastPassedIndex;
      }
      // If before all segments, show the first one
      return segments.length > 0 ? 0 : -1;
    }

    return activeIndex;
  });

  protected readonly windowSegments = computed<DisplaySegment[]>(() => {
    const segments = this.segments();
    if (!segments.length) {
      return [];
    }

    const activeIndex = this.activeSegmentIndex();
    if (activeIndex < 0 || activeIndex >= segments.length) {
      return [];
    }

    const buildSegment = (segment: LyricSegment | undefined, role: SegmentRole): DisplaySegment | null => {
      if (!segment) {
        return null;
      }

      return {
        segment,
        role,
        isLive: this.timeWithin(segment.start, segment.end),
      };
    };

    const previous = activeIndex > 0 ? buildSegment(segments[activeIndex - 1], 'previous') : null;
    const active = buildSegment(segments[activeIndex], 'active');
    const next = activeIndex < segments.length - 1 ? buildSegment(segments[activeIndex + 1], 'next') : null;

    return [previous, active, next].filter((segment): segment is DisplaySegment => Boolean(segment));
  });

  protected isActiveWord(start: number, end: number): boolean {
    return this.timeWithin(start, end);
  }

  private timeWithin(start: number, end: number): boolean {
    const now = this.currentTime();
    return now >= start && now <= end;
  }
}
