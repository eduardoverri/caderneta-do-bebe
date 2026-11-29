import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RoutineStore } from '../../../../core/state/routine.store';
import { DurationPipe } from '../../../../shared/pipes/duration.pipe';
import { IconComponent } from '../../../../shared/components/icon/icon.component';
import { QuickNavTarget } from '../../../../shared/components/quick-action-bar/quick-action-bar.component';

@Component({
  selector: 'app-daily-summary-cards',
  standalone: true,
  imports: [DurationPipe, IconComponent],
  styles: [`
    .metric-cell-split {
      padding: 0;
      gap: 0;
    }

    .metric-cell-main,
    button.metric-cell-action {
      border: 0;
      width: 100%;
      text-align: left;
      cursor: pointer;
      transition: background-color 150ms var(--ease-out);
    }

    .metric-cell-main {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: var(--space-4);
      background: transparent;
      min-block-size: 44px;
    }

    .metric-cell + .metric-cell {
      border-block-start: 1px solid var(--topic-border, var(--border-hairline));
    }

    @media (min-width: 720px) {
      .metric-cell + .metric-cell {
        border-block-start: none;
        border-inline-start: 1px solid var(--topic-border, var(--border-hairline));
      }
    }

    button.metric-cell-action:hover,
    .metric-cell-main:hover {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
    }

    button.metric-cell-action:active,
    .metric-cell-main:active {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      background: color-mix(in oklab, var(--topic-accent, var(--accent-primary)) 12%, var(--topic-bg, var(--bg-surface)));
    }

    .metric-quick-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      width: 100%;
      min-block-size: 40px;
      padding: 0.5rem var(--space-4);
      border: 0;
      border-block-start: 1px solid var(--topic-border, var(--border-hairline));
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      color: var(--topic-accent, var(--accent-primary));
      font-size: var(--text-sm);
      font-weight: 600;
      text-align: left;
      cursor: pointer;
      transition: background-color 150ms var(--ease-out);
    }

    .metric-quick-btn:hover {
      background: var(--topic-bg, var(--bg-surface));
      background: color-mix(in oklab, var(--topic-accent, var(--accent-primary)) 12%, var(--topic-bg-subtle, var(--bg-surface-subtle)));
    }

    .metric-quick-btn:active {
      background: color-mix(in oklab, var(--topic-accent, var(--accent-primary)) 18%, var(--topic-bg-subtle, var(--bg-surface-subtle)));
    }

    button.metric-cell-action:focus-visible,
    .metric-cell-main:focus-visible,
    .metric-quick-btn:focus-visible {
      outline: 2px solid var(--accent-primary);
      outline-offset: -2px;
    }

    .metric-action-cue {
      margin-top: auto;
      padding-top: 0.55rem;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--topic-accent, var(--accent-primary));
    }
  `],
  template: `
    <section class="metric-strip cols-3" aria-label="Resumo do dia">
      <div class="metric-cell metric-cell-split" data-topic="feeding">
        <button
          type="button"
          class="metric-cell-main"
          (click)="openRoutine.emit('feeding')">
          <span class="metric-label" style="width: 100%;">
            <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
              <span class="cat-dot feeding" aria-hidden="true"></span>
              <span>Alimentação</span>
            </span>
            <span class="text-muted">Próxima: {{ store.lastBreastSide() === 'Left' ? 'Direita' : 'Esquerda' }}</span>
          </span>
          <span class="metric-value">{{ store.lastFeedingSummary() }}</span>
        </button>

        <button
          type="button"
          class="metric-quick-btn"
          (click)="openRoutine.emit('solids')">
          <span class="row" style="gap: 0.4rem;">
            <app-icon name="utensils" [size]="15" />
            <span>Registrar refeição sólida</span>
          </span>
          <app-icon name="chevron-right" [size]="15" />
        </button>
      </div>

      <button
        type="button"
        class="metric-cell metric-cell-action"
        data-topic="diaper"
        (click)="openRoutine.emit('diapers')">
        <span class="metric-label" style="width: 100%;">
          <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
            <span class="cat-dot diaper" aria-hidden="true"></span>
            <span>Fraldas hoje</span>
          </span>
          <span class="tabular">{{ store.urineOrMixedCount() }} urina · {{ store.stoolOrMixedCount() }} evac.</span>
        </span>
        <span class="metric-value">{{ store.lastDiaperSummary() }}</span>
        @if (store.isLowHydrationAlert()) {
          <span class="clinical-alert" style="margin-top: 0.35rem; padding: 0.45rem 0.65rem; width: 100%;">
            <app-icon name="alert-triangle" [size]="15" />
            <span>{{ store.hydrationStatusMessage() }}</span>
          </span>
        } @else {
          <span class="metric-meta tabular">{{ store.totalDiaperChanges() }} troca(s) nas últimas 24h</span>
        }
        <span class="metric-action-cue">
          <span>Registrar fralda</span>
          <app-icon name="chevron-right" [size]="15" />
        </span>
      </button>

      <button
        type="button"
        class="metric-cell metric-cell-action"
        data-topic="sleep"
        (click)="openRoutine.emit('sleep')">
        <span class="metric-label" style="width: 100%;">
          <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
            <span class="cat-dot sleep" aria-hidden="true"></span>
            <span>Sono hoje</span>
          </span>
          <span class="tabular">Meta: {{ store.expectedNaps() }} sonecas</span>
        </span>
        <span class="metric-value tabular">
          {{ store.napCount() }}/{{ store.expectedNaps() }} sonecas · {{ store.totalSleepMinutes() | duration }}
        </span>
        <span class="metric-action-cue">
          <span>Registrar sono</span>
          <app-icon name="chevron-right" [size]="15" />
        </span>
      </button>
    </section>
  `
})
export class DailySummaryCardsComponent {
  readonly store = inject(RoutineStore);
  @Output() readonly openRoutine = new EventEmitter<QuickNavTarget>();
}
