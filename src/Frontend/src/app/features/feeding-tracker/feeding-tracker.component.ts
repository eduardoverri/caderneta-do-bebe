import { Component, OnInit, computed, inject, model } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RoutineEventModel, RoutineStore } from '../../core/state/routine.store';
import { BabyStore } from '../../core/state/baby.store';
import { LoadingOverlayService } from '../../core/services/loading-overlay.service';
import { BreastTimerComponent } from './components/breast-timer/breast-timer.component';
import { SolidsPlateSelectorComponent } from './components/solids-plate-selector/solids-plate-selector.component';
import { AllergenMonitorComponent } from './components/allergen-monitor/allergen-monitor.component';
import { HungerCuesGuideComponent } from './components/hunger-cues-guide/hunger-cues-guide.component';

export type FeedingMode = 'BREAST_MILK' | 'SOLIDS' | 'ALLERGENS' | 'HISTORY';

@Component({
  selector: 'app-feeding-tracker',
  standalone: true,
  imports: [
    DatePipe,
    BreastTimerComponent,
    SolidsPlateSelectorComponent,
    AllergenMonitorComponent,
    HungerCuesGuideComponent
  ],
  template: `
    <div class="stack">
      <div class="tabs-underline" role="tablist" aria-label="Modos de alimentação">
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeMode() === 'BREAST_MILK'"
          [class.active]="activeMode() === 'BREAST_MILK'"
          (click)="activeMode.set('BREAST_MILK')">
          Amamentação e leite
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeMode() === 'SOLIDS'"
          [class.active]="activeMode() === 'SOLIDS'"
          (click)="activeMode.set('SOLIDS')">
          Refeição sólida
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeMode() === 'ALLERGENS'"
          [class.active]="activeMode() === 'ALLERGENS'"
          (click)="activeMode.set('ALLERGENS')">
          Alérgenos ({{ store.allergenTrials().length }})
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeMode() === 'HISTORY'"
          [class.active]="activeMode() === 'HISTORY'"
          (click)="activeMode.set('HISTORY')">
          Histórico ({{ feedingEvents().length }}) e guia
        </button>
      </div>

      @switch (activeMode()) {
        @case ('BREAST_MILK') {
          <app-breast-timer />
        }
        @case ('SOLIDS') {
          <app-solids-plate-selector />
        }
        @case ('ALLERGENS') {
          <app-allergen-monitor />
        }
        @case ('HISTORY') {
          <section class="surface" data-topic="feeding">
            <div class="section-header">
              <div>
                <div class="topic-eyebrow">
                  <span class="cat-dot feeding" aria-hidden="true"></span>
                  <span>Alimentação · Histórico</span>
                </div>
                <h2 class="section-title">Histórico de mamadas e refeições</h2>
                <p class="section-subtitle tabular">{{ feedingEvents().length }} registro(s) salvos</p>
              </div>
            </div>

            @if (feedingEvents().length === 0) {
              <p class="text-body text-secondary">
                Nenhuma refeição ou mamada registrada ainda para esta criança.
              </p>
            } @else {
              <div class="clean-list">
                @for (ev of feedingEvents(); track ev.id) {
                  <div class="clean-list-item">
                    <div class="row-between">
                      <span style="font-weight: 600;">{{ getFeedingTitle(ev) }}</span>
                      <span class="text-sm text-muted tabular">
                        {{ ev.timestamp | date:'dd/MM/yyyy HH:mm' }}
                      </span>
                    </div>

                    @if (ev.details.feedingType === 'Solids' && ev.details.solidsDetails; as solids) {
                      <div class="text-sm text-secondary stack-sm" style="margin-top: 0.35rem; gap: 0.2rem;">
                        <div>
                          Aceitação: <strong>{{ formatAcceptance(solids.acceptanceLevel) }}</strong> ·
                          Forma: <strong>{{ formatAutonomy(solids.eatingAutonomy) }}</strong>
                        </div>
                        @if (solids.foodGroups.fruitsAndVegetables.length > 0) {
                          <div>Legumes e frutas: {{ solids.foodGroups.fruitsAndVegetables.join(', ') }}</div>
                        }
                        @if (solids.foodGroups.cerealsAndTubers.length > 0) {
                          <div>Cereais e tubérculos: {{ solids.foodGroups.cerealsAndTubers.join(', ') }}</div>
                        }
                        @if (solids.foodGroups.legumes.length > 0) {
                          <div>Feijões: {{ solids.foodGroups.legumes.join(', ') }}</div>
                        }
                        @if (solids.foodGroups.animalProtein.length > 0) {
                          <div>Carnes e ovos: {{ solids.foodGroups.animalProtein.join(', ') }}</div>
                        }
                      </div>
                    } @else if (ev.details.feedingType === 'Breast' && ev.details.breastfeedingDetails) {
                      <div class="text-sm text-secondary tabular" style="margin-top: 0.25rem;">
                        Esquerda: <strong>{{ formatSec(ev.details.breastfeedingDetails.leftDurationSeconds) }}</strong> ·
                        Direita: <strong>{{ formatSec(ev.details.breastfeedingDetails.rightDurationSeconds) }}</strong> ·
                        Última mama: <strong>{{ ev.details.breastfeedingDetails.lastSideOffered === 'Left' ? 'Esquerda' : 'Direita' }}</strong>
                      </div>
                    } @else if (ev.details.feedingType === 'Formula' || ev.details.feedingType === 'ExpressedMilk') {
                      <div class="text-sm text-secondary tabular" style="margin-top: 0.25rem;">
                        Volume ingerido: <strong>{{ ev.details.formulaVolumeMl ?? 0 }} mL</strong>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </section>

          <app-hunger-cues-guide />
        }
      }
    </div>
  `
})
export class FeedingTrackerComponent implements OnInit {
  readonly store = inject(RoutineStore);
  private readonly babyStore = inject(BabyStore);
  private readonly loadingOverlay = inject(LoadingOverlayService);

  readonly activeMode = model<FeedingMode>('BREAST_MILK');

  async ngOnInit(): Promise<void> {
    const babyId = this.babyStore.selectedBabyId();
    if (babyId && this.store.events().length === 0) {
      await this.loadingOverlay.runWithLoading(
        () => this.store.refreshFeeding(babyId),
        'Carregando registros de alimentação e alérgenos...'
      );
    } else if (babyId) {
      void this.store.refreshFeeding(babyId);
    }
  }

  readonly feedingEvents = computed<RoutineEventModel[]>(() =>
    this.store.events().filter(e => e.category === 'Feeding')
  );

  getFeedingTitle(ev: RoutineEventModel): string {
    switch (ev.details.feedingType) {
      case 'Breast':
        return `Leite materno no peito (${ev.durationMinutes ?? 1} min)`;
      case 'Formula':
        return `Leite artificial (${ev.details.formulaVolumeMl ?? 0} mL)`;
      case 'ExpressedMilk':
        return `Leite materno extraído (${ev.details.formulaVolumeMl ?? 0} mL)`;
      case 'Solids':
        return `Alimentação complementar · ${this.formatMealType(ev.details.solidsDetails?.mealType)}`;
      default:
        return 'Alimentação';
    }
  }

  formatMealType(mealType?: string): string {
    switch (mealType) {
      case 'Breakfast': return 'Café da manhã';
      case 'MorningSnack': return 'Lanche da manhã';
      case 'Lunch': return 'Almoço';
      case 'AfternoonSnack': return 'Lanche da tarde';
      case 'Dinner': return 'Jantar';
      default: return mealType ?? 'Refeição';
    }
  }

  formatAcceptance(level?: string): string {
    switch (level) {
      case 'High': return 'Alta';
      case 'Medium': return 'Média';
      case 'Low': return 'Baixa';
      case 'Refused': return 'Recusou';
      default: return level ?? '-';
    }
  }

  formatAutonomy(autonomy?: string): string {
    switch (autonomy) {
      case 'BLW_Assisted': return 'Mãos e incentivo aos talheres';
      case 'PureeSpoon': return 'Amassada / talheres';
      case 'FamilyTable': return 'Comida da família à mesa';
      default: return autonomy ?? '-';
    }
  }

  formatSec(sec: number): string {
    const m = Math.floor((sec || 0) / 60);
    const s = (sec || 0) % 60;
    return `${m}m ${s}s`;
  }
}
