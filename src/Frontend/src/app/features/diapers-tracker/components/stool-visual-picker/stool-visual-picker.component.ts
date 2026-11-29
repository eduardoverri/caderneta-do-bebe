import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-stool-visual-picker',
  standalone: true,
  styles: [`
    .swatch {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
      border: 1px solid rgba(18, 33, 38, 0.25);
    }
  `],
  template: `
    <div class="stack" style="margin-bottom: var(--space-4);">
      <div class="field">
        <span class="field-label">Escala de cores das fezes (p. 18 e 23)</span>
        <div class="choice-grid" role="radiogroup" aria-label="Escala de cores das fezes">
          @for (c of colors; track c.value) {
            <button
              type="button"
              role="radio"
              class="choice-btn"
              [attr.aria-checked]="selectedColor === c.value"
              [class.selected]="!c.isAlert && selectedColor === c.value"
              [class.selected-critical]="c.isAlert && selectedColor === c.value"
              (click)="selectColor.emit(c.value)">
              <span class="swatch" [style.background]="c.hex" aria-hidden="true"></span>
              <span>{{ c.label }}</span>
            </button>
          }
        </div>
      </div>

      <div class="field">
        <span class="field-label">Consistência e aspecto</span>
        <div class="segmented-bar full-width" role="radiogroup" aria-label="Consistência das fezes">
          @for (cons of consistencies; track cons.value) {
            <button
              type="button"
              role="radio"
              class="segmented-btn"
              [attr.aria-checked]="selectedConsistency === cons.value"
              [class.active]="selectedConsistency === cons.value"
              (click)="selectConsistency.emit(cons.value)">
              <span>{{ cons.label }}</span>
            </button>
          }
        </div>
      </div>
    </div>
  `
})
export class StoolVisualPickerComponent {
  @Input() selectedColor = 'Mustard';
  @Input() selectedConsistency = 'LiquidPastous';
  @Output() readonly selectColor = new EventEmitter<string>();
  @Output() readonly selectConsistency = new EventEmitter<string>();

  readonly colors = [
    { value: 'Mustard', label: 'Amarelada (normal 1–5)', hex: '#D4A017', isAlert: false },
    { value: 'BrownishGreen', label: 'Esverdeada ou marrom (normal 1–5)', hex: '#6B7A3A', isAlert: false },
    { value: 'WhiteGrey', label: 'Branca ou cinzenta (urgência 6–8)', hex: '#E5E7EB', isAlert: true },
    { value: 'Black', label: 'Escura (avaliar)', hex: '#1F2937', isAlert: true },
    { value: 'RedBlood', label: 'Com sangue (perigo)', hex: '#DC2626', isAlert: true }
  ];

  readonly consistencies = [
    { value: 'LiquidPastous', label: 'Líquida / pastosa' },
    { value: 'MoldedPastous', label: 'Pastosa / formada' },
    { value: 'Hardened', label: 'Ressecada / esforço' }
  ];
}
