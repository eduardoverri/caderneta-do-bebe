import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../../../../core/state/routine.store';
import { PopupAlertService } from '../../../../core/services/popup-alert.service';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-solids-plate-selector',
  standalone: true,
  imports: [FormsModule, OfficialReferenceComponent],
  template: `
    <section class="surface" data-topic="feeding">
      <div class="section-header">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot feeding" aria-hidden="true"></span>
            <span>Alimentação · Sólidos</span>
          </div>
          <h2 class="section-title">Registrar refeição sólida</h2>
          <p class="section-subtitle">Monte o prato conforme os quatro grupos alimentares da Caderneta</p>
        </div>
      </div>

      <div class="grid-3" style="margin-bottom: var(--space-4);">
        <div class="field">
          <label class="field-label">Refeição</label>
          <select class="input-field" [(ngModel)]="mealType">
            <option value="Breakfast">Café da manhã</option>
            <option value="MorningSnack">Lanche da manhã (fruta)</option>
            <option value="Lunch">Almoço (4 grupos)</option>
            <option value="AfternoonSnack">Lanche da tarde (fruta)</option>
            <option value="Dinner">Jantar (4 grupos)</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Aceitação</label>
          <select class="input-field" [(ngModel)]="acceptanceLevel">
            <option value="High">Alta (aceitou bem)</option>
            <option value="Medium">Média</option>
            <option value="Low">Baixa</option>
            <option value="Refused">Recusou (reoferecer em 8–10 tentativas)</option>
          </select>
        </div>

        <div class="field">
          <label class="field-label">Consistência e forma</label>
          <select class="input-field" [(ngModel)]="eatingAutonomy">
            <option value="PureeSpoon">Amassada com garfo / colher</option>
            <option value="BLW_Assisted">Em pedaços com as mãos e talheres</option>
            <option value="FamilyTable">Mesma comida da família à mesa</option>
          </select>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom: var(--space-4);">
        <div class="surface-subtle stack-sm">
          <div class="field-label">Legumes, verduras e frutas</div>
          <div class="choice-grid">
            @for (item of vegOptions; track item) {
              <button
                type="button"
                class="choice-btn"
                [class.selected]="selectedVeg().includes(item)"
                (click)="toggleItem(selectedVeg, vegOtherActive, item)">
                {{ item }}
              </button>
            }
            <button
              type="button"
              class="choice-btn"
              [class.selected]="vegOtherActive()"
              (click)="toggleOther(selectedVeg, vegOtherActive)">
              Outros
            </button>
            <button
              type="button"
              class="choice-btn"
              [class.selected]="selectedVeg().includes('Nenhum')"
              (click)="selectNone(selectedVeg, vegOtherActive, vegOtherText)">
              Nenhum
            </button>
          </div>
          @if (vegOtherActive()) {
            <input
              type="text"
              class="input-field"
              [ngModel]="vegOtherText()"
              (ngModelChange)="vegOtherText.set($event)"
              placeholder="Ex.: beterraba, couve, maçã" />
          }
        </div>

        <div class="surface-subtle stack-sm">
          <div class="field-label">Cereais, raízes e tubérculos</div>
          <div class="choice-grid">
            @for (item of cerealOptions; track item) {
              <button
                type="button"
                class="choice-btn"
                [class.selected]="selectedCereals().includes(item)"
                (click)="toggleItem(selectedCereals, cerealOtherActive, item)">
                {{ item }}
              </button>
            }
            <button
              type="button"
              class="choice-btn"
              [class.selected]="cerealOtherActive()"
              (click)="toggleOther(selectedCereals, cerealOtherActive)">
              Outros
            </button>
            <button
              type="button"
              class="choice-btn"
              [class.selected]="selectedCereals().includes('Nenhum')"
              (click)="selectNone(selectedCereals, cerealOtherActive, cerealOtherText)">
              Nenhum
            </button>
          </div>
          @if (cerealOtherActive()) {
            <input
              type="text"
              class="input-field"
              [ngModel]="cerealOtherText()"
              (ngModelChange)="cerealOtherText.set($event)"
              placeholder="Ex.: mandioquinha, macarrão" />
          }
        </div>

        <div class="surface-subtle stack-sm">
          <div class="field-label">Feijões (leguminosas)</div>
          <div class="choice-grid">
            @for (item of legumeOptions; track item) {
              <button
                type="button"
                class="choice-btn"
                [class.selected]="selectedLegumes().includes(item)"
                (click)="toggleItem(selectedLegumes, legumeOtherActive, item)">
                {{ item }}
              </button>
            }
            <button
              type="button"
              class="choice-btn"
              [class.selected]="legumeOtherActive()"
              (click)="toggleOther(selectedLegumes, legumeOtherActive)">
              Outros
            </button>
            <button
              type="button"
              class="choice-btn"
              [class.selected]="selectedLegumes().includes('Nenhum')"
              (click)="selectNone(selectedLegumes, legumeOtherActive, legumeOtherText)">
              Nenhum
            </button>
          </div>
          @if (legumeOtherActive()) {
            <input
              type="text"
              class="input-field"
              [ngModel]="legumeOtherText()"
              (ngModelChange)="legumeOtherText.set($event)"
              placeholder="Ex.: feijão-preto, soja" />
          }
        </div>

        <div class="surface-subtle stack-sm">
          <div class="field-label">Carnes e ovos</div>
          <div class="choice-grid">
            @for (item of proteinOptions; track item) {
              <button
                type="button"
                class="choice-btn"
                [class.selected]="selectedProteins().includes(item)"
                (click)="toggleItem(selectedProteins, proteinOtherActive, item)">
                {{ item }}
              </button>
            }
            <button
              type="button"
              class="choice-btn"
              [class.selected]="proteinOtherActive()"
              (click)="toggleOther(selectedProteins, proteinOtherActive)">
              Outros
            </button>
            <button
              type="button"
              class="choice-btn"
              [class.selected]="selectedProteins().includes('Nenhum')"
              (click)="selectNone(selectedProteins, proteinOtherActive, proteinOtherText)">
              Nenhum
            </button>
          </div>
          @if (proteinOtherActive()) {
            <input
              type="text"
              class="input-field"
              [ngModel]="proteinOtherText()"
              (ngModelChange)="proteinOtherText.set($event)"
              placeholder="Ex.: carne suína, miúdos" />
          }
        </div>
      </div>

      <button type="button" class="btn btn-primary" style="width: 100%;" (click)="savePlate()">
        Salvar refeição da criança
      </button>

      <details class="info-disclosure">
        <summary>Esquema alimentar e quantidades por idade (Quadro 1, p. 31 a 34)</summary>
        <div class="info-disclosure-body prose">
          <ul>
            <li><strong>6 meses:</strong> 2 a 3 colheres de sopa no almoço (jantar aos 6 meses ainda é leite materno).</li>
            <li><strong>7 a 8 meses:</strong> 3 a 4 colheres de sopa no almoço e no jantar.</li>
            <li><strong>9 a 12 meses:</strong> 4 a 5 colheres de sopa · <strong>1 a 2 anos:</strong> 5 a 6 colheres de sopa.</li>
            <li>Zero açúcar e zero ultraprocessados antes dos 2 anos de idade.</li>
          </ul>
          <app-official-reference page="p. 31 a 34" />
        </div>
      </details>
    </section>
  `
})
export class SolidsPlateSelectorComponent {
  readonly store = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);

  mealType = 'Lunch';
  acceptanceLevel = 'High';
  eatingAutonomy = 'PureeSpoon';

  readonly vegOptions = ['Abóbora', 'Brócolis', 'Cenoura', 'Abobrinha', 'Espinafre', 'Chuchu', 'Banana', 'Mamão'];
  readonly cerealOptions = ['Arroz', 'Batata-doce', 'Mandioca', 'Inhame', 'Aveia', 'Milho / Fubá'];
  readonly legumeOptions = ['Feijão carioca', 'Lentilha', 'Grão-de-bico', 'Ervilha'];
  readonly proteinOptions = ['Carne de boi', 'Frango', 'Ovos', 'Peixe', 'Fígado'];

  readonly selectedVeg = signal<string[]>([]);
  readonly selectedCereals = signal<string[]>([]);
  readonly selectedLegumes = signal<string[]>([]);
  readonly selectedProteins = signal<string[]>([]);

  readonly vegOtherActive = signal<boolean>(false);
  readonly vegOtherText = signal<string>('');
  readonly cerealOtherActive = signal<boolean>(false);
  readonly cerealOtherText = signal<string>('');
  readonly legumeOtherActive = signal<boolean>(false);
  readonly legumeOtherText = signal<string>('');
  readonly proteinOtherActive = signal<boolean>(false);
  readonly proteinOtherText = signal<string>('');

  toggleItem(
    targetSignal: ReturnType<typeof signal<string[]>>,
    _otherActiveSignal: ReturnType<typeof signal<boolean>>,
    item: string
  ): void {
    const current = targetSignal().filter(i => i !== 'Nenhum');
    if (current.includes(item)) {
      targetSignal.set(current.filter(i => i !== item));
    } else {
      targetSignal.set([...current, item]);
    }
  }

  toggleOther(
    targetSignal: ReturnType<typeof signal<string[]>>,
    otherActiveSignal: ReturnType<typeof signal<boolean>>
  ): void {
    const next = !otherActiveSignal();
    otherActiveSignal.set(next);
    if (next) {
      targetSignal.set(targetSignal().filter(i => i !== 'Nenhum'));
    }
  }

  selectNone(
    targetSignal: ReturnType<typeof signal<string[]>>,
    otherActiveSignal: ReturnType<typeof signal<boolean>>,
    otherTextSignal: ReturnType<typeof signal<string>>
  ): void {
    if (targetSignal().includes('Nenhum')) {
      targetSignal.set([]);
    } else {
      otherActiveSignal.set(false);
      otherTextSignal.set('');
      targetSignal.set(['Nenhum']);
    }
  }

  private buildGroupList(
    selected: string[],
    otherActive: boolean,
    otherText: string
  ): string[] {
    const list = [...selected];
    const custom = otherText.trim();
    if (otherActive && custom) {
      list.push(`Outros: ${custom}`);
    } else if (otherActive && !custom) {
      list.push('Outros');
    }
    return list;
  }

  async savePlate(): Promise<void> {
    if (
      (this.vegOtherActive() && !this.vegOtherText().trim()) ||
      (this.cerealOtherActive() && !this.cerealOtherText().trim()) ||
      (this.legumeOtherActive() && !this.legumeOtherText().trim()) ||
      (this.proteinOtherActive() && !this.proteinOtherText().trim())
    ) {
      this.popupAlert.incompleteForm(
        'Preencha a descrição do campo "Outros" nos grupos alimentares selecionados.'
      );
      return;
    }

    const fruitsAndVegetables = this.buildGroupList(
      this.selectedVeg(),
      this.vegOtherActive(),
      this.vegOtherText()
    );
    const cerealsAndTubers = this.buildGroupList(
      this.selectedCereals(),
      this.cerealOtherActive(),
      this.cerealOtherText()
    );
    const legumes = this.buildGroupList(
      this.selectedLegumes(),
      this.legumeOtherActive(),
      this.legumeOtherText()
    );
    const animalProtein = this.buildGroupList(
      this.selectedProteins(),
      this.proteinOtherActive(),
      this.proteinOtherText()
    );

    if (
      fruitsAndVegetables.length === 0 ||
      cerealsAndTubers.length === 0 ||
      legumes.length === 0 ||
      animalProtein.length === 0
    ) {
      this.popupAlert.incompleteForm(
        'Selecione pelo menos um item ou a opção "Nenhum" em cada um dos quatro grupos de alimentos.'
      );
      return;
    }

    const allergens: string[] = [];
    for (const p of animalProtein) {
      if (p.includes('Ovo')) allergens.push('Ovos de galinha');
      if (p.includes('Peixe') || p.includes('Pescados')) allergens.push('Pescados');
    }
    for (const c of cerealsAndTubers) {
      if (c.includes('Aveia') || c.includes('Trigo')) allergens.push('Aveia / Trigo');
    }

    await this.store.logSolidsPlate({
      mealType: this.mealType,
      fruitsAndVegetables,
      cerealsAndTubers,
      legumes,
      animalProtein,
      acceptanceLevel: this.acceptanceLevel,
      eatingAutonomy: this.eatingAutonomy,
      allergensPresented: allergens
    });
  }
}
