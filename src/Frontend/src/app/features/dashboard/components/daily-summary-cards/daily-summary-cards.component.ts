import { Component, inject } from '@angular/core';
import { RoutineStore } from '../../../../core/state/routine.store';
import { DurationPipe } from '../../../../shared/pipes/duration.pipe';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-daily-summary-cards',
  standalone: true,
  imports: [DurationPipe, IconComponent],
  template: `
    <section class="metric-strip cols-3" aria-label="Resumo do dia">
      <div class="metric-cell" data-topic="feeding">
        <div class="metric-label">
          <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
            <span class="cat-dot feeding" aria-hidden="true"></span>
            <span>Alimentação</span>
          </span>
          <span class="text-muted">Próxima: {{ store.lastBreastSide() === 'Left' ? 'Direita' : 'Esquerda' }}</span>
        </div>
        <div class="metric-value">{{ store.lastFeedingSummary() }}</div>
      </div>

      <div class="metric-cell" data-topic="diaper">
        <div class="metric-label">
          <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
            <span class="cat-dot diaper" aria-hidden="true"></span>
            <span>Fraldas hoje</span>
          </span>
          <span class="tabular">{{ store.urineOrMixedCount() }} urina · {{ store.stoolOrMixedCount() }} evac.</span>
        </div>
        <div class="metric-value">{{ store.lastDiaperSummary() }}</div>
        @if (store.isLowHydrationAlert()) {
          <div class="clinical-alert" style="margin-top: 0.35rem; padding: 0.45rem 0.65rem;">
            <app-icon name="alert-triangle" [size]="15" />
            <span>{{ store.hydrationStatusMessage() }}</span>
          </div>
        } @else {
          <div class="metric-meta tabular">{{ store.totalDiaperChanges() }} troca(s) nas últimas 24h</div>
        }
      </div>

      <div class="metric-cell" data-topic="sleep">
        <div class="metric-label">
          <span class="row" style="gap: 0.45rem; color: var(--topic-accent); font-weight: 700;">
            <span class="cat-dot sleep" aria-hidden="true"></span>
            <span>Sono hoje</span>
          </span>
          <span class="tabular">Meta: {{ store.expectedNaps() }} sonecas</span>
        </div>
        <div class="metric-value tabular">
          {{ store.napCount() }}/{{ store.expectedNaps() }} sonecas · {{ store.totalSleepMinutes() | duration }}
        </div>
      </div>
    </section>
  `
})
export class DailySummaryCardsComponent {
  readonly store = inject(RoutineStore);
}
