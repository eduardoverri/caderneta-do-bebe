import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-quick-code-pad',
  standalone: true,
  template: `
    <div class="stack" style="margin-bottom: var(--space-4);">
      <div class="field">
        <span class="field-label">Estado da fralda</span>
        <div class="segmented-bar full-width" role="radiogroup" aria-label="Estado da fralda">
          @for (st of states; track st.code) {
            <button
              type="button"
              role="radio"
              class="segmented-btn"
              [attr.aria-checked]="selectedState === st.code"
              [class.active]="selectedState === st.code"
              (click)="selectState.emit(st.code)">
              <span>{{ st.code }} · {{ st.label }}</span>
            </button>
          }
        </div>
      </div>

      <div class="field">
        <span class="field-label">Volume observado</span>
        <div class="segmented-bar full-width" role="radiogroup" aria-label="Volume observado">
          @for (vol of volumes; track vol.level) {
            <button
              type="button"
              role="radio"
              class="segmented-btn"
              [attr.aria-checked]="selectedVolume === vol.level"
              [class.active]="selectedVolume === vol.level"
              (click)="selectVolume.emit(vol.level)">
              <span>{{ vol.level }} · {{ vol.label }}</span>
            </button>
          }
        </div>
      </div>
    </div>
  `
})
export class QuickCodePadComponent {
  @Input() selectedState = 'M';
  @Input() selectedVolume = 2;
  @Output() readonly selectState = new EventEmitter<string>();
  @Output() readonly selectVolume = new EventEmitter<number>();

  readonly states = [
    { code: 'L', label: 'Limpa' },
    { code: 'U', label: 'Urina' },
    { code: 'E', label: 'Evacuação' },
    { code: 'M', label: 'Mista' }
  ];

  readonly volumes = [
    { level: 1, label: 'Pouco' },
    { level: 2, label: 'Médio (habitual)' },
    { level: 3, label: 'Cheia' }
  ];
}
