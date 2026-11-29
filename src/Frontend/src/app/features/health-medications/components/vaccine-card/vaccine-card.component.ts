import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { BabyStore, VaccineRecord, CampaignVaccineRecord } from '../../../../core/state/baby.store';
import { RoutineStore } from '../../../../core/state/routine.store';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-vaccine-card',
  standalone: true,
  imports: [FormsModule, DatePipe, OfficialReferenceComponent, IconComponent],
  styles: [`
    .vaccine-row {
      padding: 0.85rem 0;
      border-top: 1px solid var(--border-hairline);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .vaccine-row:first-child {
      border-top: none;
      padding-top: 0;
    }

    .vaccine-main {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-3);
      flex-wrap: wrap;
    }

    .vaccine-age {
      font-size: var(--text-sm);
      color: var(--text-muted);
      font-weight: 500;
    }

    .vaccine-name {
      font-size: var(--text-body);
      font-weight: 600;
      color: var(--text-primary);
    }

    .vaccine-status-btn {
      cursor: pointer;
      transition: opacity 150ms var(--ease-out);
    }

    .vaccine-meta {
      font-size: var(--text-sm);
      color: var(--text-secondary);
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem 0.75rem;
    }

    .vaccine-edit-drawer {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, transparent);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      margin-top: 0.25rem;
    }

    .ref-img {
      width: 100%;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-hairline);
    }
  `],
  template: `
    <div class="stack" data-topic="health">
      <section class="surface">
        <div class="section-header">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot health" aria-hidden="true"></span>
              <span>Saúde · Vacinação</span>
            </div>
            <h2 class="section-title">Calendário Nacional de Vacinação</h2>
            <p class="section-subtitle tabular">
              {{ appliedCount() }} aplicadas · {{ pendingCount() }} pendentes · {{ (babyStore.activeBaby().campaignVaccines || []).length }} campanhas
            </p>
          </div>

          <div class="segmented-bar" role="tablist" aria-label="Filtrar vacinas por idade">
            <button
              type="button"
              role="tab"
              class="segmented-btn"
              [attr.aria-selected]="filterGroup() === 'ALL'"
              [class.active]="filterGroup() === 'ALL'"
              (click)="filterGroup.set('ALL')">
              Todas ({{ babyStore.activeBaby().vaccines.length }})
            </button>
            <button
              type="button"
              role="tab"
              class="segmented-btn"
              [attr.aria-selected]="filterGroup() === 'ATE_12_MESES'"
              [class.active]="filterGroup() === 'ATE_12_MESES'"
              (click)="filterGroup.set('ATE_12_MESES')">
              Até 12 meses
            </button>
            <button
              type="button"
              role="tab"
              class="segmented-btn"
              [attr.aria-selected]="filterGroup() === 'APOS_12_MESES'"
              [class.active]="filterGroup() === 'APOS_12_MESES'"
              (click)="filterGroup.set('APOS_12_MESES')">
              12 meses ou mais
            </button>
          </div>
        </div>

        <div class="clean-list">
          @for (vac of filteredVaccines(); track vac.code) {
            <div class="vaccine-row">
              <div class="vaccine-main">
                <div style="min-width: 0;">
                  <div class="vaccine-age">
                    {{ vac.ageGroupSection || (vac.recommendedMonth === 0 ? 'Ao nascer' : vac.recommendedMonth + ' meses') }} · {{ vac.doseLabel || 'Dose' }}
                  </div>
                  <div class="vaccine-name">{{ vac.name }}</div>
                </div>

                <div class="row" style="gap: 0.35rem;">
                  <button
                    type="button"
                    class="status-pill vaccine-status-btn"
                    [style.opacity]="savingVaccineCode() === vac.code ? '0.6' : '1'"
                    [disabled]="savingVaccineCode() === vac.code"
                    [class.ok]="vac.status === 'Applied'"
                    [class.critical]="vac.status === 'Overdue'"
                    [class.warning]="vac.status !== 'Applied' && vac.status !== 'Overdue'"
                    (click)="toggleVaccineStatus(vac)"
                    [title]="vac.status === 'Applied' ? 'Alternar para pendente' : 'Marcar como aplicada hoje'">
                    <app-icon
                      [name]="vac.status === 'Applied' ? 'check-circle' : (vac.status === 'Overdue' ? 'alert-triangle' : 'calendar')"
                      [size]="14" />
                    <span>{{ vac.status === 'Applied' ? 'Aplicada' : (vac.status === 'Overdue' ? 'Em atraso' : 'Pendente') }}</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-icon"
                    (click)="openEditVaccine(vac)"
                    [attr.aria-label]="editingVaccineCode() === vac.code ? 'Fechar edição' : 'Editar detalhes da vacina'"
                    title="Editar detalhes">
                    <app-icon [name]="editingVaccineCode() === vac.code ? 'x' : 'edit'" [size]="15" />
                  </button>
                </div>
              </div>

              @if (vac.status === 'Applied' || vac.lot || vac.healthUnit || vac.laboratory) {
                <div class="vaccine-meta tabular">
                  @if (vac.appliedAt) { <span>Data: <strong>{{ vac.appliedAt | date:'dd/MM/yyyy' }}</strong></span> }
                  @if (vac.lot) { <span>Lote: <strong>{{ vac.lot }}</strong></span> }
                  @if (vac.laboratory) { <span>Laboratório: <strong>{{ vac.laboratory }}</strong></span> }
                  @if (vac.healthUnit) { <span>Unidade: <strong>{{ vac.healthUnit }}</strong></span> }
                </div>
              }

              @if (editingVaccineCode() === vac.code) {
                <div class="vaccine-edit-drawer stack-sm">
                  @if (vac.diseasesPrevented) {
                    <p class="text-sm text-secondary">
                      <strong>Doenças evitadas:</strong> {{ vac.diseasesPrevented }}
                    </p>
                  }
                  <div class="grid-3">
                    <div class="field">
                      <label class="field-label">Situação</label>
                      <select class="input-field" [(ngModel)]="editForm.status">
                        <option value="Pending">Pendente</option>
                        <option value="Applied">Aplicada</option>
                        <option value="Overdue">Em atraso</option>
                      </select>
                    </div>
                    <div class="field">
                      <label class="field-label">Data</label>
                      <input type="date" class="input-field" [(ngModel)]="editForm.appliedAt" />
                    </div>
                    <div class="field">
                      <label class="field-label">Lote</label>
                      <input type="text" class="input-field" [(ngModel)]="editForm.lot" placeholder="Ex.: 2401A" />
                    </div>
                    <div class="field">
                      <label class="field-label">Laboratório</label>
                      <input type="text" class="input-field" [(ngModel)]="editForm.laboratory" placeholder="Bio-Manguinhos / Butantan" />
                    </div>
                    <div class="field">
                      <label class="field-label">Unidade (UBS)</label>
                      <input type="text" class="input-field" [(ngModel)]="editForm.healthUnit" placeholder="UBS Centro" />
                    </div>
                  </div>
                  <div class="row" style="justify-content: flex-end; margin-top: 0.35rem;">
                    <button type="button" class="btn btn-sm btn-ghost" (click)="editingVaccineCode.set(null)">
                      Cancelar
                    </button>
                    <button type="button" class="btn btn-sm btn-primary" (click)="saveVaccine(vac.code)">
                      Salvar vacina
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <details class="info-disclosure">
          <summary>Quadro oficial do Calendário Nacional e orientações (p. 15, 104 e 105)</summary>
          <div class="info-disclosure-body">
            <p class="prose">
              Amamentar durante a aplicação da vacina ajuda a deixar a criança mais tranquila (p. 15).
            </p>
            <div class="grid-2">
              <img src="imagens/p106_pag104_calendario_nacional_vacinacao.jpg" alt="Calendário Nacional de Vacinação pág. 104" class="ref-img" loading="lazy" />
              <img src="imagens/p107_pag105_registro_aplicacao_vacinas.jpg" alt="Registro da Aplicação das Vacinas pág. 105" class="ref-img" loading="lazy" />
            </div>
            <app-official-reference page="p. 15, 104, 105 e 106" />
          </div>
        </details>
      </section>

      <details class="section-accordion">
        <summary>Outras vacinas e campanhas (Influenza, Covid-19, Multivacinação · p. 106)</summary>
        <div class="section-accordion-body stack">
          <div class="grid-3">
            <div class="field">
              <label class="field-label">Vacina / campanha</label>
              <input type="text" class="input-field" [(ngModel)]="campaignForm.vaccineName" placeholder="Ex.: Influenza / Covid-19" />
            </div>
            <div class="field">
              <label class="field-label">Dose</label>
              <input type="text" class="input-field" [(ngModel)]="campaignForm.dose" placeholder="Ex.: 1ª dose / anual" />
            </div>
            <div class="field">
              <label class="field-label">Data</label>
              <input type="date" class="input-field" [(ngModel)]="campaignForm.date" />
            </div>
            <div class="field">
              <label class="field-label">Lote</label>
              <input type="text" class="input-field" [(ngModel)]="campaignForm.lot" placeholder="Lote / fabricante" />
            </div>
            <div class="field">
              <label class="field-label">Unidade</label>
              <input type="text" class="input-field" [(ngModel)]="campaignForm.healthUnit" placeholder="UBS" />
            </div>
          </div>

          <div>
            <button type="button" class="btn btn-primary btn-sm" (click)="addCampaignVaccine()">
              <app-icon name="plus" [size]="15" />
              <span>Registrar vacina de campanha</span>
            </button>
          </div>

          @if ((babyStore.activeBaby().campaignVaccines || []).length > 0) {
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Vacina</th>
                    <th>Dose</th>
                    <th>Data</th>
                    <th>Lote</th>
                    <th>Unidade</th>
                    <th style="text-align: right;">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  @for (cv of babyStore.activeBaby().campaignVaccines; track cv.id) {
                    <tr>
                      <td style="font-weight: 600;">{{ cv.vaccineName }}</td>
                      <td>{{ cv.dose }}</td>
                      <td class="tabular">{{ cv.date }}</td>
                      <td class="tabular">{{ cv.lot }}</td>
                      <td>{{ cv.healthUnit }}</td>
                      <td style="text-align: right;">
                        <button
                          type="button"
                          class="btn btn-icon"
                          style="color: var(--semantic-critical);"
                          (click)="deleteCampaign(cv.id)"
                          aria-label="Excluir vacina de campanha">
                          <app-icon name="trash" [size]="15" />
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </details>
    </div>
  `
})
export class VaccineCardComponent {
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);

  readonly filterGroup = signal<'ALL' | 'ATE_12_MESES' | 'APOS_12_MESES'>('ALL');
  readonly editingVaccineCode = signal<string | null>(null);
  readonly savingVaccineCode = signal<string | null>(null);

  readonly appliedCount = computed(() =>
    (this.babyStore.activeBaby().vaccines || []).filter(v => v.status === 'Applied').length
  );
  readonly pendingCount = computed(() =>
    (this.babyStore.activeBaby().vaccines || []).filter(v => v.status !== 'Applied').length
  );

  editForm = {
    status: 'Applied' as 'Pending' | 'Applied' | 'Overdue',
    appliedAt: new Date().toISOString().slice(0, 10),
    lot: '',
    laboratory: '',
    healthUnit: '',
    signature: ''
  };

  campaignForm: CampaignVaccineRecord = {
    id: '',
    vaccineName: '',
    dose: 'Dose Campanha',
    date: new Date().toISOString().slice(0, 10),
    lot: '',
    healthUnit: '',
    signature: ''
  };

  filteredVaccines(): VaccineRecord[] {
    const all = this.babyStore.activeBaby().vaccines || [];
    const filter = this.filterGroup();
    if (filter === 'ATE_12_MESES') {
      return all.filter(v => v.recommendedMonth < 12);
    }
    if (filter === 'APOS_12_MESES') {
      return all.filter(v => v.recommendedMonth >= 12);
    }
    return all;
  }

  openEditVaccine(vac: VaccineRecord): void {
    if (this.editingVaccineCode() === vac.code) {
      this.editingVaccineCode.set(null);
      return;
    }
    this.editForm = {
      status: vac.status || 'Applied',
      appliedAt: vac.appliedAt ? vac.appliedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
      lot: vac.lot || '',
      laboratory: vac.laboratory || '',
      healthUnit: vac.healthUnit || '',
      signature: vac.signature || ''
    };
    this.editingVaccineCode.set(vac.code);
  }

  async toggleVaccineStatus(vac: VaccineRecord): Promise<void> {
    if (this.savingVaccineCode()) return;
    this.savingVaccineCode.set(vac.code);
    try {
      const nextStatus: 'Pending' | 'Applied' = vac.status === 'Applied' ? 'Pending' : 'Applied';
      const today = new Date().toISOString().slice(0, 10);
      this.editForm = {
        status: nextStatus,
        appliedAt: today,
        lot: vac.lot || '',
        laboratory: vac.laboratory || '',
        healthUnit: vac.healthUnit || '',
        signature: vac.signature || ''
      };
      await this.saveVaccine(vac.code);
    } finally {
      this.savingVaccineCode.set(null);
    }
  }

  readonly toggleVaccine = this.toggleVaccineStatus.bind(this);

  async saveVaccine(code: string): Promise<void> {
    await this.routineStore.updateNationalVaccine(code, {
      status: this.editForm.status,
      appliedAt: this.editForm.status === 'Applied' && this.editForm.appliedAt
        ? new Date(`${this.editForm.appliedAt}T12:00:00`).toISOString()
        : undefined,
      lot: this.editForm.lot,
      laboratory: this.editForm.laboratory,
      healthUnit: this.editForm.healthUnit,
      signature: this.editForm.signature
    });
    this.editingVaccineCode.set(null);
  }

  async addCampaignVaccine(): Promise<void> {
    if (!this.campaignForm.vaccineName.trim()) return;
    await this.routineStore.upsertCampaignVaccine({
      ...this.campaignForm,
      id: `CAMP-${Date.now()}`
    });
    this.campaignForm = {
      id: '',
      vaccineName: '',
      dose: 'Dose Campanha',
      date: new Date().toISOString().slice(0, 10),
      lot: '',
      healthUnit: '',
      signature: ''
    };
  }

  async deleteCampaign(id: string): Promise<void> {
    await this.routineStore.deleteCampaignVaccine(id);
  }
}
