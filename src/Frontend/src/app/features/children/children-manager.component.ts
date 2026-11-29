import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { BabyModel, BabyStore } from '../../core/state/baby.store';
import { RoutineStore } from '../../core/state/routine.store';
import { PopupAlertService } from '../../core/services/popup-alert.service';
import { LoadingOverlayService } from '../../core/services/loading-overlay.service';
import { BabyAgePipe } from '../../shared/pipes/baby-age.pipe';
import { OfficialReferenceComponent } from '../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-children-manager',
  standalone: true,
  imports: [FormsModule, DatePipe, BabyAgePipe, OfficialReferenceComponent, IconComponent],
  template: `
    <div class="grid-2" data-topic="family">
      <section class="surface">
        <div class="section-header">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot family" aria-hidden="true"></span>
              <span>Família · Perfis</span>
            </div>
            <h2 class="section-title">Crianças vinculadas</h2>
            <p class="section-subtitle">
              Conta: <strong>{{ authService.currentUser()?.email }}</strong> · {{ babyStore.babies().length }} cadastro(s)
            </p>
          </div>
        </div>

        @if (babyStore.babies().length === 0) {
          <div class="surface-subtle">
            <p class="text-body" style="font-weight: 600;">Nenhuma criança cadastrada nesta conta ainda.</p>
            <p class="text-sm text-secondary" style="margin-top: 0.25rem;">Preencha o formulário ao lado para iniciar a Caderneta.</p>
          </div>
        } @else {
          <div class="clean-list">
            @for (b of babyStore.babies(); track b.id) {
              <div class="clean-list-item stack-sm">
                <div class="row-between">
                  <div>
                    <div class="row" style="gap: 0.5rem;">
                      <span style="font-weight: 700;">{{ b.name }}</span>
                      @if (babyStore.selectedBabyId() === b.id) {
                        <span class="status-pill ok">Ativa</span>
                      }
                      @if ((b.sharedWithEmails?.length ?? 0) > 0 || (b.ownerUserId && b.ownerUserId !== babyStore.currentUserId())) {
                        <span class="status-pill accent">Compartilhada</span>
                      }
                    </div>
                    <div class="text-sm text-secondary tabular" style="margin-top: 0.2rem;">
                      <strong>{{ b | babyAge }}</strong> · Nasc.: {{ b.birthDate | date:'dd/MM/yyyy' }} ({{ b.gestationalWeeks }}s {{ b.gestationalDays }}d)
                    </div>
                    <div class="text-sm text-muted tabular">
                      {{ b.currentWeightGrams }} g · {{ b.currentHeightCm }} cm · PC {{ b.headCircumferenceCm }} cm · {{ b.bloodType }}
                    </div>
                  </div>

                  <div class="row" style="gap: 0.35rem;">
                    @if (babyStore.selectedBabyId() !== b.id) {
                      <button type="button" class="btn btn-sm btn-primary" (click)="selectChild(b.id)">
                        Selecionar
                      </button>
                    }
                    <button
                      type="button"
                      class="btn btn-sm"
                      (click)="toggleSharePanel(b.id)"
                      [attr.aria-expanded]="sharingBabyId() === b.id"
                      title="Compartilhar com outra conta Google">
                      <app-icon name="share" [size]="14" />
                      <span>Compartilhar</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-icon"
                      style="color: var(--semantic-critical);"
                      (click)="removeChild(b.id)"
                      aria-label="Remover cadastro">
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                </div>

                @if ((b.sharedWithEmails?.length ?? 0) > 0 && sharingBabyId() !== b.id) {
                  <div class="text-sm text-secondary">
                    Compartilhada com: <strong>{{ b.sharedWithEmails?.join(', ') }}</strong>
                  </div>
                }

                @if (sharingBabyId() === b.id) {
                  <div class="surface-subtle stack-sm">
                    <label class="field-label">
                      Compartilhar {{ b.name }} com outra conta Google
                    </label>
                    <div class="row">
                      <input
                        type="email"
                        class="input-field"
                        style="flex: 1; min-width: 200px;"
                        [(ngModel)]="shareEmailInput"
                        placeholder="exemplo@gmail.com"
                        (keyup.enter)="shareChild(b)" />
                      <button type="button" class="btn btn-sm btn-primary" (click)="shareChild(b)">
                        Vincular
                      </button>
                      <button type="button" class="btn btn-sm btn-ghost" (click)="sharingBabyId.set(null)">
                        Fechar
                      </button>
                    </div>

                    @if ((b.sharedWithEmails?.length ?? 0) > 0) {
                      <div class="row" style="margin-top: 0.25rem;">
                        @for (email of b.sharedWithEmails; track email) {
                          <span class="status-pill">
                            <span>{{ email }}</span>
                            <button
                              type="button"
                              style="background: none; border: none; color: inherit; cursor: pointer; display: inline-flex;"
                              title="Remover acesso deste e-mail"
                              (click)="unshareChild(b.id, email)">
                              <app-icon name="x" [size]="13" />
                            </button>
                          </span>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </section>

      <section class="surface">
        <div class="section-header">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot family" aria-hidden="true"></span>
              <span>Família · Novo cadastro</span>
            </div>
            <h2 class="section-title">Cadastrar nova criança</h2>
            <p class="section-subtitle">Dados iniciais de nascimento e medidas atuais</p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom: var(--space-4);">
          <div class="field">
            <label class="field-label">Nome da criança</label>
            <input type="text" class="input-field" [(ngModel)]="name" placeholder="Nome completo" />
          </div>

          <div class="field">
            <label class="field-label">Data de nascimento</label>
            <input type="date" class="input-field" [(ngModel)]="birthDateInput" />
          </div>

          <div class="field">
            <label class="field-label">Idade gestacional (semanas)</label>
            <input type="number" class="input-field tabular" [(ngModel)]="gestationalWeeks" min="24" max="42" />
          </div>

          <div class="field">
            <label class="field-label">Idade gestacional (dias)</label>
            <input type="number" class="input-field tabular" [(ngModel)]="gestationalDays" min="0" max="6" />
          </div>

          <div class="field">
            <label class="field-label">Peso (g)</label>
            <input type="number" class="input-field tabular" [(ngModel)]="currentWeightGrams" min="500" max="20000" />
          </div>

          <div class="field">
            <label class="field-label">Comprimento / estatura (cm)</label>
            <input type="number" step="0.5" class="input-field tabular" [(ngModel)]="currentHeightCm" min="30" max="110" />
          </div>

          <div class="field">
            <label class="field-label">Perímetro cefálico (cm)</label>
            <input type="number" step="0.1" class="input-field tabular" [(ngModel)]="headCircumferenceCm" min="20" max="60" />
          </div>

          <div class="field">
            <label class="field-label">Sexo</label>
            <select class="input-field" [(ngModel)]="gender">
              <option value="F">Menina (feminino)</option>
              <option value="M">Menino (masculino)</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label">Tipo sanguíneo</label>
            <select class="input-field" [(ngModel)]="bloodType">
              <option value="O+">O+</option>
              <option value="A+">A+</option>
              <option value="B+">B+</option>
              <option value="AB+">AB+</option>
              <option value="O-">O-</option>
              <option value="A-">A-</option>
            </select>
          </div>
        </div>

        <button type="button" class="btn btn-primary" style="width: 100%;" (click)="createChild()">
          Cadastrar criança
        </button>

        <details class="info-disclosure">
          <summary>Idade corrigida para prematuros (p. 2, 19 e 89)</summary>
          <div class="info-disclosure-body prose">
            <p>
              Para bebês nascidos com menos de 37 semanas (pré-termo), corrige-se a idade diminuindo da idade cronológica o tempo que faltou para completar 40 semanas de gestação.
            </p>
            <app-official-reference page="p. 2, 4, 19 e 89" />
          </div>
        </details>
      </section>
    </div>
  `
})
export class ChildrenManagerComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);
  private readonly loadingOverlay = inject(LoadingOverlayService);

  @Output() readonly childSelected = new EventEmitter<void>();

  readonly sharingBabyId = signal<string | null>(null);
  shareEmailInput = '';

  name = '';
  birthDateInput = '';
  gestationalWeeks = 39;
  gestationalDays = 0;
  gender = 'F';
  currentWeightGrams = 3200;
  currentHeightCm = 49;
  headCircumferenceCm = 35;
  bloodType = 'O+';

  async ngOnInit(): Promise<void> {
    if (this.authService.isAuthenticated() && this.babyStore.babies().length === 0) {
      await this.loadingOverlay.runWithLoading(
        () => this.routineStore.loadFamilyAndBabies(),
        'Carregando cadastro das crianças...'
      );
    } else if (this.authService.isAuthenticated()) {
      void this.routineStore.loadFamilyAndBabies();
    }
  }

  async selectChild(babyId: string): Promise<void> {
    await this.loadingOverlay.runWithLoading(async () => {
      this.babyStore.selectBaby(babyId);
      await this.routineStore.refreshAllForBaby(babyId, true);
    }, `Carregando dados de ${this.babyStore.activeBaby()?.name || 'criança'}...`);
    this.childSelected.emit();
  }

  async createChild(): Promise<void> {
    if (!this.name.trim()) {
      this.popupAlert.incompleteForm('Informe o nome da criança para realizar o cadastro.');
      return;
    }
    if (!this.birthDateInput) {
      this.popupAlert.incompleteForm('Informe a data de nascimento da criança.');
      return;
    }
    if (
      !this.gestationalWeeks ||
      this.gestationalWeeks < 22 ||
      this.gestationalWeeks > 44 ||
      this.gestationalDays === null ||
      this.gestationalDays === undefined ||
      this.gestationalDays < 0 ||
      this.gestationalDays > 6
    ) {
      this.popupAlert.incompleteForm('Preencha as semanas e dias gestacionais com valores válidos.');
      return;
    }
    if (
      !this.currentWeightGrams ||
      this.currentWeightGrams <= 0 ||
      !this.currentHeightCm ||
      this.currentHeightCm <= 0 ||
      !this.headCircumferenceCm ||
      this.headCircumferenceCm <= 0
    ) {
      this.popupAlert.incompleteForm('Preencha o peso, o comprimento e o perímetro cefálico com valores válidos.');
      return;
    }

    const created = await this.routineStore.createChildForAuthenticatedUser({
      name: this.name.trim(),
      birthDate: new Date(this.birthDateInput).toISOString(),
      gestationalWeeks: this.gestationalWeeks,
      gestationalDays: this.gestationalDays,
      gender: this.gender,
      birthWeightGrams: this.currentWeightGrams,
      birthLengthCm: this.currentHeightCm,
      currentWeightGrams: this.currentWeightGrams,
      currentHeightCm: this.currentHeightCm,
      headCircumferenceCm: this.headCircumferenceCm,
      bloodType: this.bloodType
    });
    if (created) {
      this.name = '';
      this.birthDateInput = '';
      this.childSelected.emit();
    }
  }

  async removeChild(babyId: string): Promise<void> {
    await this.routineStore.deleteChildForAuthenticatedUser(babyId);
  }

  toggleSharePanel(babyId: string): void {
    if (this.sharingBabyId() === babyId) {
      this.sharingBabyId.set(null);
    } else {
      this.sharingBabyId.set(babyId);
      this.shareEmailInput = '';
    }
  }

  async shareChild(baby: BabyModel): Promise<void> {
    const email = this.shareEmailInput.trim();
    if (!email) {
      this.popupAlert.incompleteForm('Informe o e-mail da conta Google que deseja vincular.');
      return;
    }

    await this.loadingOverlay.runWithLoading(async () => {
      const updated = await this.routineStore.shareChildWithEmail(baby.id, email);
      if (updated) {
        this.shareEmailInput = '';
      }
    }, `Compartilhando ${baby.name}...`);
  }

  async unshareChild(babyId: string, email: string): Promise<void> {
    await this.loadingOverlay.runWithLoading(async () => {
      await this.routineStore.unshareChildFromEmail(babyId, email);
    }, 'Removendo compartilhamento...');
  }
}
