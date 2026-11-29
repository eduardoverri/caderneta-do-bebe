import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../../../../core/state/routine.store';
import { PopupAlertService } from '../../../../core/services/popup-alert.service';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-nap-stopwatch',
  standalone: true,
  imports: [FormsModule, OfficialReferenceComponent, IconComponent],
  styles: [`
    .timer-band {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--space-3);
      padding: var(--space-4);
      border-radius: var(--radius-md);
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, transparent);
      margin-bottom: var(--space-4);
    }

    .timer-digits {
      font-size: var(--text-display);
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.03em;
      color: var(--text-primary);
    }
  `],
  template: `
    <section class="surface" data-topic="sleep">
      <div class="section-header" style="margin-bottom: var(--space-3);">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot sleep" aria-hidden="true"></span>
            <span>Sono · Cronômetro</span>
          </div>
          <h2 class="section-title">Registrar sessão de sono</h2>
          <p class="section-subtitle">Cronometre em tempo real ou informe a duração manual</p>
        </div>
      </div>

      <div class="timer-band">
        <div>
          <div class="text-sm text-secondary">Cronômetro</div>
          <div class="timer-digits tabular">{{ formattedElapsed() }}</div>
        </div>
        <button
          type="button"
          class="btn"
          [class.btn-primary]="!isRunning()"
          (click)="toggleTimer()">
          <app-icon [name]="isRunning() ? 'pause' : 'play'" [size]="15" />
          <span>{{ isRunning() ? 'Pausar' : 'Iniciar agora' }}</span>
        </button>
      </div>

      <div class="grid-2" style="margin-bottom: var(--space-3);">
        <div class="field">
          <label class="field-label">Período</label>
          <select class="input-field" [(ngModel)]="sleepType">
            <option value="Nap">Sono diurno (soneca)</option>
            <option value="NightSleep">Sono noturno</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Duração (minutos)</label>
          <input type="number" class="input-field tabular" [(ngModel)]="durationMinutes" min="5" max="720" />
        </div>

        <div class="field">
          <label class="field-label">Local</label>
          <select class="input-field" [(ngModel)]="sleepLocation">
            <option value="Crib">Berço (barriga para cima)</option>
            <option value="Lap">Colo / posição canguru</option>
            <option value="Stroller">Carrinho</option>
            <option value="CoSleeping">Alojamento conjunto</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Como adormeceu</label>
          <select class="input-field" [(ngModel)]="fallingAsleepMethod">
            <option value="Canções de ninar suaves e leitura">Canções suaves e leitura</option>
            <option value="Aconchego no colo e toque suave">Aconchego no colo</option>
            <option value="Amamentação no peito">Amamentação no peito</option>
            <option value="Deitada de barriga para cima no berço">Sozinha no berço</option>
          </select>
        </div>
      </div>

      <label class="check-option" style="margin-bottom: var(--space-4);">
        <input type="checkbox" [(ngModel)]="hadResistance" />
        <span>Apresentou resistência ou dificuldade para dormir</span>
      </label>

      <button type="button" class="btn btn-primary" style="width: 100%;" (click)="saveSleep()">
        <span>Salvar sessão de sono</span>
      </button>

      <details class="info-disclosure">
        <summary>Orientações sobre sono seguro (p. 17, 41, 42 e 61)</summary>
        <div class="info-disclosure-body prose">
          <ul>
            <li>Sempre posicionar o bebê de <strong>barriga para cima</strong>, com boca e nariz descobertos, sem travesseiro, cobertor ou objetos soltos no berço (grades com no máximo 6 cm entre elas, p. 61).</li>
            <li>Dia: ambiente normalmente iluminado e barulho habitual; noite: ambiente escuro e silencioso.</li>
            <li><strong>Sinal de perigo (p. 23):</strong> criança muito sonolenta, com dificuldade para acordar. Procure urgência ou ligue 192 (SAMU).</li>
          </ul>
          <app-official-reference page="p. 17, 23, 41, 42 e 61" />
        </div>
      </details>
    </section>
  `
})
export class NapStopwatchComponent {
  readonly store = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);

  readonly isRunning = signal(false);
  readonly elapsedSeconds = signal(0);
  private intervalId?: ReturnType<typeof setInterval>;

  sleepType: 'Nap' | 'NightSleep' = 'Nap';
  durationMinutes = 75;
  sleepLocation = 'Crib';
  fallingAsleepMethod = 'Canções de ninar suaves e leitura';
  hadResistance = false;

  formattedElapsed(): string {
    const total = this.elapsedSeconds();
    const m = Math.floor(total / 60).toString().padStart(2, '0');
    const s = (total % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  toggleTimer(): void {
    if (this.isRunning()) {
      this.isRunning.set(false);
      if (this.intervalId) clearInterval(this.intervalId);
      if (this.elapsedSeconds() >= 60) {
        this.durationMinutes = Math.round(this.elapsedSeconds() / 60);
      }
    } else {
      this.isRunning.set(true);
      this.intervalId = setInterval(() => {
        this.elapsedSeconds.update(s => s + 1);
      }, 1000);
    }
  }

  async saveSleep(): Promise<void> {
    if (this.isRunning()) this.toggleTimer();
    if (!this.durationMinutes || this.durationMinutes <= 0 || !this.sleepType || !this.sleepLocation || !this.fallingAsleepMethod) {
      this.popupAlert.incompleteForm('Informe uma duração válida em minutos e preencha os campos da sessão de sono.');
      return;
    }

    await this.store.logSleepSession({
      sleepType: this.sleepType,
      durationMinutes: this.durationMinutes,
      sleepLocation: this.sleepLocation,
      fallingAsleepMethod: this.fallingAsleepMethod,
      sleepQuality: this.hadResistance ? 'Restless' : 'Good',
      awakeningsCount: 0,
      hadResistance: this.hadResistance
    });
    this.elapsedSeconds.set(0);
  }
}
