import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../../core/state/routine.store';
import { BabyStore } from '../../core/state/baby.store';
import { LoadingOverlayService } from '../../core/services/loading-overlay.service';
import { QuickCodePadComponent } from './components/quick-code-pad/quick-code-pad.component';
import { StoolVisualPickerComponent } from './components/stool-visual-picker/stool-visual-picker.component';
import { OfficialReferenceComponent } from '../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-diapers-tracker',
  standalone: true,
  imports: [FormsModule, QuickCodePadComponent, StoolVisualPickerComponent, OfficialReferenceComponent],
  template: `
    <section class="surface" data-topic="diaper">
      <div class="section-header">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot diaper" aria-hidden="true"></span>
            <span>Fraldas e hidratação</span>
          </div>
          <h2 class="section-title">Registro de fraldas e fezes</h2>
          <p class="section-subtitle tabular">
            Código selecionado: <strong>{{ state }}{{ volume }}</strong> · {{ store.hydrationStatusMessage() }}
          </p>
        </div>
        <span class="text-sm text-secondary tabular" style="font-weight: 600;">
          {{ store.totalDiaperChanges() }} troca(s) hoje
        </span>
      </div>

      <app-quick-code-pad
        [selectedState]="state"
        [selectedVolume]="volume"
        (selectState)="state = $event"
        (selectVolume)="volume = $event" />

      @if (state === 'E' || state === 'M') {
        <app-stool-visual-picker
          [selectedColor]="stoolColor"
          [selectedConsistency]="stoolConsistency"
          (selectColor)="stoolColor = $event"
          (selectConsistency)="stoolConsistency = $event" />
      }

      <div class="surface-subtle row" style="gap: 1.5rem; margin-bottom: var(--space-4);">
        <label class="check-option">
          <input type="checkbox" [(ngModel)]="barrierCreamApplied" />
          <span>Higiene com água e proteção contra assaduras (sem talco)</span>
        </label>

        <label class="check-option">
          <input type="checkbox" [(ngModel)]="hasBlood" />
          <span>Presença de sangue nas fezes (sinal de perigo)</span>
        </label>
      </div>

      <button type="button" class="btn btn-primary" style="width: 100%;" (click)="saveDiaper()">
        <span>Salvar troca de fralda ({{ state }}{{ volume }})</span>
      </button>

      <details class="info-disclosure">
        <summary>Escala de cores das fezes e sinais de desidratação (p. 18 a 23)</summary>
        <div class="info-disclosure-body prose">
          <ul>
            <li><strong>Troca de fraldas (p. 18):</strong> limpe preferencialmente com água morna e nunca utilize talco (risco de sufocação, p. 61).</li>
            <li><strong>Alerta de atresia biliar (p. 18):</strong> fezes esbranquiçadas, acinzentadas ou amareladas muito claras exigem avaliação médica de urgência.</li>
            <li><strong>Sinais de desidratação (p. 21):</strong> olhos fundos, muita sede, choro sem lágrimas, boca seca e pouca urina. Oferecer Soro de Reidratação Oral (SRO).</li>
          </ul>
          <app-official-reference page="p. 18 a 23" />
        </div>
      </details>
    </section>
  `
})
export class DiapersTrackerComponent implements OnInit {
  readonly store = inject(RoutineStore);
  private readonly babyStore = inject(BabyStore);
  private readonly loadingOverlay = inject(LoadingOverlayService);

  state = 'M';
  volume = 2;
  stoolColor = 'Mustard';
  stoolConsistency = 'MoldedPastous';
  barrierCreamApplied = true;
  hasBlood = false;

  async ngOnInit(): Promise<void> {
    const babyId = this.babyStore.selectedBabyId();
    if (babyId && this.store.events().length === 0) {
      await this.loadingOverlay.runWithLoading(
        () => this.store.refreshDiapers(babyId),
        'Carregando registros de fraldas e hidratação...'
      );
    } else if (babyId) {
      void this.store.refreshDiapers(babyId);
    }
  }

  async saveDiaper(): Promise<void> {
    await this.store.logQuickDiaper({
      code: `${this.state}${this.volume}`,
      volumeLevel: this.volume,
      stoolColor: this.state === 'E' || this.state === 'M' ? this.stoolColor : undefined,
      stoolConsistency: this.state === 'E' || this.state === 'M' ? this.stoolConsistency : undefined,
      hasBlood: this.hasBlood || this.stoolColor === 'RedBlood',
      barrierCreamApplied: this.barrierCreamApplied
    });
  }
}
