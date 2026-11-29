import { Component, inject } from '@angular/core';
import { RoutineStore } from '../../../../core/state/routine.store';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-transition-readiness-chart',
  standalone: true,
  imports: [OfficialReferenceComponent],
  template: `
    @if (store.napTransition(); as tr) {
      <section class="surface" data-topic="sleep">
        <div class="section-header" style="margin-bottom: var(--space-3);">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot sleep" aria-hidden="true"></span>
              <span>Sono · Transição de sonecas</span>
            </div>
            <h2 class="section-title">Transição de sonecas</h2>
            <p class="section-subtitle">Prontidão baseada na resistência dos últimos 10 dias</p>
          </div>
          <span
            class="status-pill tabular"
            [class.warning]="tr.isTransitionRecommended"
            [class.ok]="!tr.isTransitionRecommended">
            {{ tr.daysWithResistanceLast10Days }}/{{ tr.requiredConsecutiveDaysThreshold }} dias com resistência
          </span>
        </div>

        <div class="surface-subtle stack-sm">
          <div class="text-sm text-secondary">Estágio atual</div>
          <div class="text-heading">{{ tr.targetTransition }}</div>
          <p class="text-body text-secondary prose">{{ tr.clinicalRecommendation }}</p>
        </div>

        <details class="info-disclosure">
          <summary>Orientações sobre ritmo, choro e idade corrigida (p. 16 a 19, 41 e 42)</summary>
          <div class="info-disclosure-body prose">
            <ul>
              <li><strong>Recém-nascido (p. 16, 17 e 24):</strong> mama de 8 a 12 vezes ao dia em livre demanda, sem horários fixos.</li>
              <li><strong>2 a 4 meses (p. 41):</strong> criar gradualmente rotina de mamadas, banho e brincar no tempo acordada.</li>
              <li><strong>6 a 9 meses (p. 42):</strong> rotina diária mais estruturada de dormir, comer e brincar junto à família.</li>
              <li><strong>Choro e colo (p. 16 e 38):</strong> bebês não ficam viciados em colo; acolher oferece segurança emocional.</li>
            </ul>
            <app-official-reference page="p. 16–19, 24, 38, 41 e 42" />
          </div>
        </details>
      </section>
    }
  `
})
export class TransitionReadinessChartComponent {
  readonly store = inject(RoutineStore);
}
