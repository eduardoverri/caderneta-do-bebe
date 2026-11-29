import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BabyStore } from '../../../../core/state/baby.store';
import { RoutineStore } from '../../../../core/state/routine.store';
import { PopupAlertService } from '../../../../core/services/popup-alert.service';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-dose-calculator',
  standalone: true,
  imports: [FormsModule, OfficialReferenceComponent, IconComponent],
  template: `
    <section class="surface" data-topic="health">
      <div class="section-header">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot health" aria-hidden="true"></span>
            <span>Saúde · Medicação segura</span>
          </div>
          <h2 class="section-title">Administração segura de medicamentos</h2>
          <p class="section-subtitle tabular">
            Peso de referência: <strong>{{ weightKg() }} kg</strong> · Teto seguro estimado: <strong>{{ maxSafeMg() }} mg</strong>
          </p>
        </div>
      </div>

      @if (doseMg() > maxSafeMg()) {
        <div class="clinical-alert" style="margin-bottom: var(--space-4);">
          <app-icon name="alert-triangle" [size]="16" />
          <span>Dose informada ({{ doseMg() }} mg) ultrapassa o teto calculado de {{ maxSafeMg() }} mg para {{ weightKg() }} kg.</span>
        </div>
      }

      <div class="grid-2" style="margin-bottom: var(--space-4);">
        <div class="field">
          <label class="field-label">Medicamento prescrito</label>
          <select class="input-field" [ngModel]="medicationName()" (ngModelChange)="medicationName.set($event)">
            <option value="Paracetamol Gotas (200mg/mL)">Paracetamol gotas (200 mg/mL) · int. 6h</option>
            <option value="Dipirona Gotas (500mg/mL)">Dipirona sódica (500 mg/mL) · int. 6h</option>
            <option value="Ibuprofeno Infantil (100mg/mL)">Ibuprofeno infantil (100 mg/mL) · int. 8h</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Temperatura (°C)</label>
          <input type="number" step="0.1" class="input-field tabular" [(ngModel)]="temperature" />
        </div>

        <div class="field">
          <label class="field-label">Dose (mg)</label>
          <input type="number" class="input-field tabular" [ngModel]="doseMg()" (ngModelChange)="doseMg.set(+$event)" />
        </div>

        <div class="field">
          <label class="field-label">Indicação / sintoma</label>
          <input type="text" class="input-field" [(ngModel)]="reason" />
        </div>
      </div>

      <div class="row">
        <button type="button" class="btn btn-primary" style="flex: 1;" (click)="submitDose()">
          <app-icon name="shield" [size]="16" />
          <span>Validar e registrar dose</span>
        </button>

        <button type="button" class="btn btn-ghost" (click)="simulateOverdoseTest()" title="Simula tentativa de superdosagem">
          Testar bloqueio
        </button>
      </div>

      <details class="info-disclosure">
        <summary>Alertas de febre, hipotermia e intoxicação (p. 23, 58, 61 e 64)</summary>
        <div class="info-disclosure-body prose">
          <ul>
            <li>Nunca administre medicamentos sem prescrição médica e mantenha-os fora do alcance da criança (p. 61 e 63).</li>
            <li><strong>Febre (≥ 37,5 °C) ou hipotermia (≤ 35,5 °C)</strong> exigem avaliação; em menores de 3 meses a febre é sinal de alerta imediato.</li>
            <li>Emergências toxicológicas: <strong>SAMU (192)</strong> ou <strong>CEATOX (0800-722-6001)</strong>.</li>
          </ul>
          <app-official-reference page="p. 23, 58, 61, 63 e 64" />
        </div>
      </details>
    </section>
  `
})
export class DoseCalculatorComponent {
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);

  readonly medicationName = signal('Dipirona Gotas (500mg/mL)');
  readonly doseMg = signal(95);
  temperature = 38.2;
  reason = 'Febre (≥ 37,5 °C) / Nascimento dos dentes de leite';

  readonly weightKg = computed(() => +(this.babyStore.activeBaby().currentWeightGrams / 1000).toFixed(2));
  readonly maxSafeMg = computed(() => {
    const isIbu = this.medicationName().toLowerCase().includes('ibuprofeno');
    return +(this.weightKg() * (isIbu ? 10 : 15)).toFixed(1);
  });

  async submitDose(): Promise<void> {
    if (
      !this.medicationName().trim() ||
      !this.doseMg() ||
      this.doseMg() <= 0 ||
      !this.temperature ||
      this.temperature <= 0 ||
      !this.reason.trim()
    ) {
      this.popupAlert.incompleteForm(
        'Preencha a medicação, temperatura aferida, dose solicitada e indicação clínica.'
      );
      return;
    }

    await this.routineStore.administerMedication({
      medicationName: this.medicationName(),
      doseMg: this.doseMg(),
      dosageGiven: `${this.doseMg()} mg`,
      measuredTemperatureCelsius: this.temperature,
      reason: this.reason.trim()
    });
  }

  async simulateOverdoseTest(): Promise<void> {
    this.doseMg.set(250);
    await this.submitDose();
  }
}
