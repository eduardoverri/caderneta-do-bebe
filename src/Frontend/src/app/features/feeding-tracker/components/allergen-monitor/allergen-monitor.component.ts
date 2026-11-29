import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../../../../core/state/routine.store';
import { PopupAlertService } from '../../../../core/services/popup-alert.service';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-allergen-monitor',
  standalone: true,
  imports: [FormsModule, OfficialReferenceComponent, IconComponent],
  template: `
    <section class="surface" data-topic="feeding">
      <div class="section-header">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot feeding" aria-hidden="true"></span>
            <span>Alimentação · Alérgenos</span>
          </div>
          <h2 class="section-title">Monitoramento de novos alimentos (72h)</h2>
          <p class="section-subtitle">Acompanhe possíveis reações nas primeiras 72 horas após a oferta</p>
        </div>
      </div>

      <div class="surface-subtle stack-sm" style="margin-bottom: var(--space-4);">
        <div class="field-label">Iniciar observação de novo alimento</div>
        <div class="grid-3">
          <select class="input-field" [(ngModel)]="newAllergenName">
            <option value="Ovos de galinha (Grupo das carnes e ovos)">Ovos de galinha</option>
            <option value="Pescados / Peixe (Grupo das carnes e ovos)">Pescados / peixe</option>
            <option value="Amendoim, castanhas e nozes (Grupo pág. 32)">Amendoim, castanhas e nozes</option>
            <option value="Trigo / Aveia (Grupo dos cereais)">Trigo / aveia</option>
            <option value="Coalhadas, iogurtes naturais sem açúcar e queijos">Iogurte natural / queijos</option>
          </select>
          <input type="text" class="input-field" [(ngModel)]="initialDose" placeholder="Quantidade (ex.: 2 colheres)" />
          <button type="button" class="btn btn-primary" (click)="startTrial()">
            Iniciar observação
          </button>
        </div>
      </div>

      @if (store.allergenTrials().length === 0) {
        <p class="text-body text-secondary">Nenhum alimento em acompanhamento no momento.</p>
      } @else {
        <div class="clean-list">
          @for (item of store.allergenTrials(); track item.trial.id) {
            <div class="clean-list-item stack-sm">
              <div class="row-between">
                <div>
                  <div style="font-weight: 600;">{{ item.trial.foodName }}</div>
                  <div class="text-sm text-secondary">{{ item.evaluation.clinicalGuidance }}</div>
                </div>
                <span
                  class="status-pill tabular"
                  [class.critical]="item.evaluation.hasAlertSymptoms"
                  [class.ok]="!item.evaluation.hasAlertSymptoms && item.trial.status === 'SafeCompleted'"
                  [class.warning]="!item.evaluation.hasAlertSymptoms && item.trial.status !== 'SafeCompleted'">
                  @if (item.evaluation.hasAlertSymptoms) {
                    <app-icon name="alert-triangle" [size]="14" />
                    <span>Alerta registrado</span>
                  } @else if (item.trial.status === 'SafeCompleted') {
                    <app-icon name="check-circle" [size]="14" />
                    <span>Concluído sem reações</span>
                  } @else {
                    <app-icon name="clock" [size]="14" />
                    <span>{{ item.evaluation.remainingHours }}h restantes</span>
                  }
                </span>
              </div>

              @if (item.trial.status === 'MonitoringActive') {
                <div class="row">
                  <span class="text-sm text-muted">Registrar sintoma:</span>
                  <button type="button" class="btn btn-sm" (click)="reportSymptom(item.trial.id, 'hives')">
                    Manchas na pele
                  </button>
                  <button type="button" class="btn btn-sm" (click)="reportSymptom(item.trial.id, 'swelling')">
                    Dificuldade respiratória / inchaço
                  </button>
                  <button type="button" class="btn btn-sm" (click)="reportSymptom(item.trial.id, 'vomiting')">
                    Vômitos / diarreia
                  </button>
                </div>
              }
            </div>
          }
        </div>
      }

      <details class="info-disclosure">
        <summary>Orientações sobre novos alimentos e sinais de perigo (p. 23, 32 e 33)</summary>
        <div class="info-disclosure-body prose">
          <p>
            Quando a criança recusar determinado alimento, ofereça novamente em outras refeições (são necessárias de 8 a 10 tentativas em média para aceitação). Em caso de manchas avermelhadas, vômitos persistentes ou dificuldade para respirar, procure urgência (SAMU 192).
          </p>
          <app-official-reference page="p. 23, 32 e 33" />
        </div>
      </details>
    </section>
  `
})
export class AllergenMonitorComponent {
  readonly store = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);
  newAllergenName = 'Ovos de galinha (Grupo das carnes e ovos)';
  initialDose = '';

  async startTrial(): Promise<void> {
    if (!this.newAllergenName.trim() || !this.initialDose.trim()) {
      this.popupAlert.incompleteForm(
        'Informe o alimento e a quantidade inicial ofertada para iniciar o acompanhamento.'
      );
      return;
    }

    await this.store.startAllergenTrial({
      foodName: this.newAllergenName,
      foodCategory: 'Quadro 2 · Grupos de Alimentos (Caderneta da Criança, pág. 32)',
      initialQuantityOffered: this.initialDose.trim()
    });
    this.initialDose = '';
  }

  async reportSymptom(trialId: string, type: 'hives' | 'swelling' | 'vomiting'): Promise<void> {
    await this.store.updateAllergenSymptoms(trialId, {
      hivesOrRash: type === 'hives',
      facialSwelling: type === 'swelling',
      acuteVomiting: type === 'vomiting',
      explosiveDiarrhea: type === 'vomiting',
      wheezing: type === 'swelling'
    });
  }
}
