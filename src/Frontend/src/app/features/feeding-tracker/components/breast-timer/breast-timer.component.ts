import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../../../../core/state/routine.store';
import { PopupAlertService } from '../../../../core/services/popup-alert.service';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-breast-timer',
  standalone: true,
  imports: [FormsModule, OfficialReferenceComponent],
  styles: [`
    .total-display {
      padding: var(--space-4);
      border-radius: var(--radius-md);
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, transparent);
      text-align: center;
      margin-bottom: var(--space-4);
    }

    .total-digits {
      font-size: var(--text-display);
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--text-primary);
      margin-top: 0.2rem;
    }

    .side-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: var(--space-4);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      color: var(--text-primary);
      cursor: pointer;
      transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out);
    }

    .side-btn:hover {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
    }

    .side-btn.recording {
      border-color: var(--accent-primary);
      background: var(--accent-soft);
      color: var(--accent-soft-ink);
    }

    .side-time {
      font-size: var(--text-heading);
      font-weight: 700;
    }
  `],
  template: `
    <div class="grid-2">
      <section class="surface" data-topic="feeding">
        <div class="section-header" style="margin-bottom: var(--space-3);">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot feeding" aria-hidden="true"></span>
              <span>Alimentação · Livre demanda</span>
            </div>
            <h2 class="section-title">Amamentação no peito</h2>
            <p class="section-subtitle">
              Última mama: <strong>{{ store.lastBreastSide() === 'Left' ? 'Esquerda' : 'Direita' }}</strong>
            </p>
          </div>
        </div>

        <div class="total-display">
          <div class="text-sm text-secondary">Tempo total</div>
          <div class="total-digits tabular">{{ totalDurationFormatted() }}</div>
        </div>

        <div class="grid-2" style="margin-bottom: var(--space-4);">
          <button
            type="button"
            class="side-btn"
            [class.recording]="activeSide() === 'Left'"
            (click)="toggleSide('Left')">
            <span class="text-sm text-secondary">Mama esquerda</span>
            <span class="side-time tabular">{{ leftDurationFormatted() }}</span>
            <span class="text-sm text-muted">
              {{ activeSide() === 'Left' ? 'Gravando' : 'Toque para iniciar' }}
            </span>
          </button>

          <button
            type="button"
            class="side-btn"
            [class.recording]="activeSide() === 'Right'"
            (click)="toggleSide('Right')">
            <span class="text-sm text-secondary">Mama direita</span>
            <span class="side-time tabular">{{ rightDurationFormatted() }}</span>
            <span class="text-sm text-muted">
              {{ activeSide() === 'Right' ? 'Gravando' : 'Toque para iniciar' }}
            </span>
          </button>
        </div>

        <button type="button" class="btn btn-primary" style="width: 100%;" (click)="saveFeedingSession()">
          Salvar mamada no peito
        </button>

        <details class="info-disclosure">
          <summary>Pega da mama e livre demanda (p. 24 a 26)</summary>
          <div class="info-disclosure-body prose">
            <ul>
              <li><strong>Livre demanda:</strong> exclusivo até 6 meses (sem água, chás ou outros leites) e mantido até 2 anos ou mais.</li>
              <li><strong>Boa pega:</strong> barriga com barriga, boca bem aberta, lábios virados para fora, queixo tocando a mama e nariz livre.</li>
              <li><strong>Leite posterior:</strong> o leite do fim da mamada é rico em gordura, sacia e favorece o ganho de peso.</li>
            </ul>
            <app-official-reference page="p. 24 a 26" />
          </div>
        </details>
      </section>

      <section class="surface" data-topic="feeding">
        <div class="section-header" style="margin-bottom: var(--space-3);">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot feeding" aria-hidden="true"></span>
              <span>Alimentação · Volume</span>
            </div>
            <h2 class="section-title">Leite extraído ou fórmula</h2>
            <p class="section-subtitle">Registre o volume ingerido em mililitros</p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom: var(--space-3);">
          <div class="field">
            <label class="field-label">Tipo de oferta</label>
            <select
              class="input-field"
              [ngModel]="bottleType()"
              (ngModelChange)="bottleType.set($event)">
              <option value="ExpressedMilk">Leite materno extraído (copinho/colher)</option>
              <option value="Formula">Leite artificial / fórmula</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label">Volume (mL)</label>
            <input
              type="number"
              class="input-field tabular"
              min="5"
              max="500"
              step="5"
              [ngModel]="bottleVolumeMl()"
              (ngModelChange)="bottleVolumeMl.set(+$event)" />
          </div>
        </div>

        <div class="choice-grid" style="margin-bottom: var(--space-4);">
          @for (vol of presetVolumes; track vol) {
            <button
              type="button"
              class="choice-btn tabular"
              [class.selected]="bottleVolumeMl() === vol"
              (click)="bottleVolumeMl.set(vol)">
              {{ vol }} mL
            </button>
          }
        </div>

        <button type="button" class="btn btn-primary" style="width: 100%;" (click)="saveBottleFeeding()">
          Registrar {{ bottleType() === 'Formula' ? 'fórmula' : 'leite extraído' }} ({{ bottleVolumeMl() }} mL)
        </button>

        <details class="info-disclosure">
          <summary>Conservação do leite materno extraído (p. 28 a 30)</summary>
          <div class="info-disclosure-body prose">
            <ul>
              <li>Conservar em geladeira por até <strong>12 horas</strong> e no freezer/congelador por até <strong>15 dias</strong>.</li>
              <li>Aquecer em banho-maria com fogo desligado; nunca ferver nem usar micro-ondas.</li>
              <li>Oferecer preferencialmente em copo, xícara ou colher, evitando bicos e mamadeiras.</li>
            </ul>
            <app-official-reference page="p. 28 a 30" />
          </div>
        </details>
      </section>
    </div>
  `
})
export class BreastTimerComponent {
  readonly store = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);

  readonly activeSide = signal<'Left' | 'Right' | 'None'>('None');
  readonly leftSeconds = signal(0);
  readonly rightSeconds = signal(0);
  private timerId?: ReturnType<typeof setInterval>;

  readonly bottleType = signal<'Formula' | 'ExpressedMilk'>('ExpressedMilk');
  readonly bottleVolumeMl = signal<number>(120);
  readonly presetVolumes = [30, 60, 90, 120, 150, 180, 210];

  readonly totalDurationFormatted = computed(() => {
    const total = this.leftSeconds() + this.rightSeconds();
    return this.formatSeconds(total);
  });

  readonly leftDurationFormatted = computed(() => this.formatSeconds(this.leftSeconds()));
  readonly rightDurationFormatted = computed(() => this.formatSeconds(this.rightSeconds()));

  toggleSide(side: 'Left' | 'Right'): void {
    if (this.activeSide() === side) {
      this.activeSide.set('None');
      if (this.timerId) clearInterval(this.timerId);
    } else {
      this.activeSide.set(side);
      if (this.timerId) clearInterval(this.timerId);
      this.timerId = setInterval(() => {
        if (this.activeSide() === 'Left') {
          this.leftSeconds.update(s => s + 1);
        } else if (this.activeSide() === 'Right') {
          this.rightSeconds.update(s => s + 1);
        }
      }, 1000);
    }
  }

  async saveFeedingSession(): Promise<void> {
    if (this.leftSeconds() <= 0 && this.rightSeconds() <= 0) {
      this.popupAlert.incompleteForm('Inicie o cronômetro em pelo menos uma das mamas antes de salvar a mamada.');
      return;
    }

    if (this.timerId) clearInterval(this.timerId);
    const lastSide = this.activeSide() !== 'None' ? this.activeSide() : (this.rightSeconds() >= this.leftSeconds() ? 'Right' : 'Left');
    this.activeSide.set('None');
    await this.store.logQuickBreastfeeding({
      side: lastSide,
      leftDurationSeconds: this.leftSeconds(),
      rightDurationSeconds: this.rightSeconds(),
      hungerCueStage: 'Early',
      satietyCues: ['Mamou até ficar satisfeita', 'Colocada na posição vertical para arrotar']
    });
    this.leftSeconds.set(0);
    this.rightSeconds.set(0);
  }

  async saveBottleFeeding(): Promise<void> {
    if (!this.bottleType() || !this.bottleVolumeMl() || this.bottleVolumeMl() <= 0) {
      this.popupAlert.incompleteForm('Informe um volume válido em mililitros (mL) antes de salvar.');
      return;
    }
    await this.store.logBottleFeeding({
      feedingType: this.bottleType(),
      volumeMl: this.bottleVolumeMl()
    });
  }

  private formatSeconds(sec: number): string {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}
