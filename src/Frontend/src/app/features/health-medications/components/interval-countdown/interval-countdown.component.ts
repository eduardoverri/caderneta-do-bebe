import { Component, inject } from '@angular/core';
import { BabyStore } from '../../../../core/state/baby.store';
import { RoutineStore } from '../../../../core/state/routine.store';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-interval-countdown',
  standalone: true,
  imports: [OfficialReferenceComponent, IconComponent],
  template: `
    <section class="surface" data-topic="health">
      <div class="section-header">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot health" aria-hidden="true"></span>
            <span>Saúde · Suplementação</span>
          </div>
          <h2 class="section-title">Suplementação diária em uso</h2>
          <p class="section-subtitle">Confirme a administração preventiva registrada na Caderneta</p>
        </div>
      </div>

      @if ((babyStore.activeBaby().activeMedications || []).length === 0) {
        <p class="text-body text-secondary">Nenhum suplemento ativo listado.</p>
      } @else {
        <div class="clean-list">
          @for (med of babyStore.activeBaby().activeMedications; track med.name) {
            <div class="clean-list-item row-between">
              <div>
                <div style="font-weight: 600;">{{ med.name }}</div>
                <div class="text-sm text-secondary">{{ med.dose }} · {{ med.frequency }}</div>
              </div>
              <button
                type="button"
                class="btn btn-sm"
                (click)="logDailySupplement(med.name, med.dose)">
                <app-icon name="check" [size]="15" />
                <span>Confirmar dose</span>
              </button>
            </div>
          }
        </div>
      }

      <details class="info-disclosure">
        <summary>Prevenção de anemia e deficiência de vitamina A (p. 36 e 103)</summary>
        <div class="info-disclosure-body prose">
          <p>
            Todas as crianças de 6 a 24 meses devem receber suplementação preventiva de ferro. Crianças de 6 meses a 4 anos e 11 meses em áreas de risco recebem megadoses de vitamina A (exceto quando em uso de sachês NutriSUS).
          </p>
          <app-official-reference page="p. 36 e 103" />
        </div>
      </details>
    </section>
  `
})
export class IntervalCountdownComponent {
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);

  async logDailySupplement(name: string, dose: string): Promise<void> {
    await this.routineStore.administerMedication({
      medicationName: name,
      doseMg: 10,
      dosageGiven: dose,
      reason: 'Suplementação preventiva (Caderneta da Criança, pág. 36 e 103)'
    });
  }
}
