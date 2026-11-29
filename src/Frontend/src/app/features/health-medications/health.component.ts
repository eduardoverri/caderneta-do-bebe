import { Component, OnInit, inject, model } from '@angular/core';
import { DoseCalculatorComponent } from './components/dose-calculator/dose-calculator.component';
import { IntervalCountdownComponent } from './components/interval-countdown/interval-countdown.component';
import { VaccineCardComponent } from './components/vaccine-card/vaccine-card.component';
import { BabyStore } from '../../core/state/baby.store';
import { RoutineStore } from '../../core/state/routine.store';
import { LoadingOverlayService } from '../../core/services/loading-overlay.service';

export type HealthView = 'VACCINES' | 'MEDICATIONS';

@Component({
  selector: 'app-health-medications',
  standalone: true,
  imports: [
    DoseCalculatorComponent,
    IntervalCountdownComponent,
    VaccineCardComponent
  ],
  template: `
    <div class="stack">
      <div class="tabs-underline" role="tablist" aria-label="Saúde e vacinação">
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeView() === 'VACCINES'"
          [class.active]="activeView() === 'VACCINES'"
          (click)="activeView.set('VACCINES')">
          Carteira de vacinação
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="activeView() === 'MEDICATIONS'"
          [class.active]="activeView() === 'MEDICATIONS'"
          (click)="activeView.set('MEDICATIONS')">
          Dose segura e suplementos
        </button>
      </div>

      @if (activeView() === 'VACCINES') {
        <app-vaccine-card />
      } @else {
        <div class="grid-2">
          <app-dose-calculator />
          <app-interval-countdown />
        </div>
      }
    </div>
  `
})
export class HealthComponent implements OnInit {
  private readonly babyStore = inject(BabyStore);
  private readonly routineStore = inject(RoutineStore);
  private readonly loadingOverlay = inject(LoadingOverlayService);

  readonly activeView = model<HealthView>('VACCINES');

  async ngOnInit(): Promise<void> {
    const babyId = this.babyStore.selectedBabyId();
    if (babyId && (this.babyStore.activeBaby().vaccines?.length ?? 0) === 0) {
      await this.loadingOverlay.runWithLoading(
        () => this.routineStore.refreshHealth(babyId),
        'Carregando carteira de vacinas e saúde...'
      );
    } else if (babyId) {
      void this.routineStore.refreshHealth(babyId);
    }
  }
}
