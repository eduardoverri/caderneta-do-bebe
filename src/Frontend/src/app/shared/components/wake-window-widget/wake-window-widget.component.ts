import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RoutineStore } from '../../../core/state/routine.store';
import { WakeWindowTimerService } from '../../../core/services/wake-window-timer.service';
import { DurationPipe } from '../../pipes/duration.pipe';
import { OfficialReferenceComponent } from '../official-reference/official-reference.component';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-wake-window-widget',
  standalone: true,
  imports: [DatePipe, DurationPipe, OfficialReferenceComponent, IconComponent],
  styles: [`
    .wake-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: var(--space-4);
    }

    .wake-heading {
      font-size: var(--text-display);
      font-weight: 700;
      line-height: 1.08;
      letter-spacing: -0.03em;
      color: var(--text-primary);
    }

    .wake-meta {
      font-size: var(--text-body);
      color: var(--text-secondary);
      margin-top: 0.4rem;
    }

    .wake-meta strong {
      color: var(--text-primary);
      font-weight: 600;
    }

    .wake-right {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.65rem;
    }

    @media (min-width: 680px) {
      .wake-right {
        align-items: flex-end;
      }
    }

    .wake-status-line {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-secondary);
    }

    .wake-status-line.optimal {
      color: var(--semantic-ok-ink);
    }

    .wake-status-line.overdue {
      color: var(--semantic-critical-ink);
    }

    .wake-track-wrap {
      margin-top: var(--space-4);
    }

    .wake-track {
      position: relative;
      height: 8px;
      border-radius: 999px;
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      overflow: hidden;
    }

    .wake-sweetspot-zone {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      background: var(--accent-soft);
      background: color-mix(in oklab, var(--topic-accent, var(--accent-primary)) 22%, transparent);
    }

    .wake-fill {
      position: relative;
      height: 100%;
      border-radius: 999px;
      transition: width 360ms var(--ease-out);
    }

    .wake-scale {
      display: flex;
      justify-content: space-between;
      margin-top: 0.4rem;
      font-size: var(--text-sm);
      color: var(--text-muted);
    }
  `],
  template: `
    @if (store.wakeWindowStatus(); as ww) {
      <section class="surface" data-topic="sleep" aria-label="Janela de vigília atual">
        <div class="wake-top">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot sleep" aria-hidden="true"></span>
              <span>Sono · Janela de vigília</span>
            </div>
            <h1 class="wake-heading tabular">
              Acordada há {{ timer.awakeMinutes() | duration }}
            </h1>
            <p class="wake-meta tabular">
              Próximo sono sugerido às <strong>{{ ww.idealSleepTime | date:'HH:mm' }}</strong>
              (limite {{ ww.maxSleepTime | date:'HH:mm' }}) · Janela de {{ ww.minWindowMinutes | duration }} a {{ ww.maxWindowMinutes | duration }}
            </p>
          </div>

          <div class="wake-right">
            @if (ww.alertLevel === 'Optimal') {
              <span class="wake-status-line optimal">
                <app-icon name="check-circle" [size]="16" />
                <span>Janela ideal para dormir agora</span>
              </span>
            } @else if (ww.alertLevel === 'Overdue') {
              <span class="wake-status-line overdue">
                <app-icon name="alert-triangle" [size]="16" />
                <span>Janela ultrapassada · Hora de descansar</span>
              </span>
            } @else {
              <span class="wake-status-line tabular">
                <app-icon name="clock" [size]="16" />
                <span>Janela ideal em {{ timer.remainingToSweetSpotMinutes() | duration }}</span>
              </span>
            }

            @if (showAction) {
              <button type="button" class="btn btn-primary" (click)="registerSleep.emit()">
                <app-icon name="moon" [size]="16" />
                <span>Registrar sono</span>
              </button>
            }
          </div>
        </div>

        <div class="wake-track-wrap">
          <div class="wake-track" role="progressbar" [attr.aria-valuenow]="timer.progressPercent()" aria-valuemin="0" aria-valuemax="100">
            <div
              class="wake-sweetspot-zone"
              [style.left.%]="ww.maxWindowMinutes > 0 ? (ww.minWindowMinutes / ww.maxWindowMinutes) * 100 : 75">
            </div>
            <div
              class="wake-fill"
              [style.width.%]="timer.progressPercent()"
              [style.background]="ww.alertLevel === 'Overdue' ? 'var(--semantic-critical)' : ww.alertLevel === 'Optimal' ? 'var(--semantic-ok)' : 'var(--accent-primary)'">
            </div>
          </div>
          <div class="wake-scale tabular">
            <span>Despertar</span>
            <span>Ideal: {{ ww.minWindowMinutes | duration }}</span>
            <span>Limite: {{ ww.maxWindowMinutes | duration }}</span>
          </div>
        </div>

        <details class="info-disclosure">
          <summary>Orientações de ambiente e sono seguro (p. 17, 41 e 42)</summary>
          <div class="info-disclosure-body prose">
            <p><strong>{{ ww.stageDescription }}</strong></p>
            <p>
              Lugar tranquilo, arejado e limpo. Sempre de barriga para cima, com boca e nariz descobertos, sem travesseiro nem cobertor solto.
              Durante o dia, manter iluminação e sons habituais; à noite, ambiente escuro e silencioso.
            </p>
            <app-official-reference page="p. 17, 41 e 42" />
          </div>
        </details>
      </section>
    }
  `
})
export class WakeWindowWidgetComponent {
  readonly store = inject(RoutineStore);
  readonly timer = inject(WakeWindowTimerService);

  @Input() showAction = false;
  @Output() readonly registerSleep = new EventEmitter<void>();
}
