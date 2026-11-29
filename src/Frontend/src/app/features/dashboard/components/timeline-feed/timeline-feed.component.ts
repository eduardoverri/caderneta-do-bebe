import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BabyStore } from '../../../../core/state/baby.store';
import { RoutineEventModel, RoutineStore } from '../../../../core/state/routine.store';
import { IconComponent } from '../../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-timeline-feed',
  standalone: true,
  imports: [DatePipe, FormsModule, IconComponent],
  styles: [`
    .timeline-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      flex-wrap: wrap;
      margin-bottom: var(--space-4);
    }

    .edit-panel {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, transparent);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      margin-bottom: var(--space-4);
    }

    .cat-cell {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      white-space: nowrap;
      font-weight: 500;
      color: var(--text-primary);
    }

    .pagination-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--space-3);
      margin-top: var(--space-4);
      padding-top: var(--space-3);
      border-top: 1px solid var(--border-hairline);
      font-size: var(--text-sm);
    }

    .page-size-select {
      width: auto;
      min-height: 34px;
      padding: 0.2rem 0.5rem;
      font-size: var(--text-sm);
    }
  `],
  template: `
    <section class="surface" [attr.data-topic]="activeTimelineTopic()" aria-label="Linha do tempo de registros">
      <div class="section-header" style="margin-bottom: var(--space-3);">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot" [class]="activeTimelineTopic()" aria-hidden="true"></span>
            <span>Histórico · {{ activeTimelineTopicLabel() }}</span>
          </div>
          <h2 class="section-title">Linha do tempo</h2>
          <p class="section-subtitle">Registros recentes de rotina e sinais clínicos</p>
        </div>

        <button
          type="button"
          class="btn btn-sm no-print"
          [disabled]="filteredEvents().length === 0"
          (click)="printFilteredTable()"
          title="Imprimir tabela com o filtro atual">
          <app-icon name="printer" [size]="15" />
          <span>Imprimir ({{ filteredEvents().length }})</span>
        </button>
      </div>

      <div class="timeline-toolbar no-print">
        <div class="segmented-bar" role="tablist" aria-label="Filtrar registros por categoria">
          <button
            type="button"
            role="tab"
            class="segmented-btn"
            data-topic="timeline"
            [attr.aria-selected]="categoryFilter() === 'ALL'"
            [class.active]="categoryFilter() === 'ALL'"
            (click)="setCategoryFilter('ALL')">
            Todos ({{ store.events().length }})
          </button>
          <button
            type="button"
            role="tab"
            class="segmented-btn"
            data-topic="sleep"
            [attr.aria-selected]="categoryFilter() === 'Sleep'"
            [class.active]="categoryFilter() === 'Sleep'"
            (click)="setCategoryFilter('Sleep')">
            Sono
          </button>
          <button
            type="button"
            role="tab"
            class="segmented-btn"
            data-topic="feeding"
            [attr.aria-selected]="categoryFilter() === 'Feeding'"
            [class.active]="categoryFilter() === 'Feeding'"
            (click)="setCategoryFilter('Feeding')">
            Alimentação
          </button>
          <button
            type="button"
            role="tab"
            class="segmented-btn"
            data-topic="diaper"
            [attr.aria-selected]="categoryFilter() === 'Diaper'"
            [class.active]="categoryFilter() === 'Diaper'"
            (click)="setCategoryFilter('Diaper')">
            Fraldas
          </button>
          <button
            type="button"
            role="tab"
            class="segmented-btn"
            data-topic="health"
            [attr.aria-selected]="categoryFilter() === 'Medication'"
            [class.active]="categoryFilter() === 'Medication'"
            (click)="setCategoryFilter('Medication')">
            Saúde
          </button>
        </div>
      </div>

      @if (editingEvent(); as editEv) {
        <div class="edit-panel stack-sm" [attr.data-topic]="getCategoryDotClass(editEv.category)">
          <div class="row-between">
            <h3 class="text-body" style="font-weight: 700;">
              Alterar registro · {{ getCategoryLabel(editEv.category) }}
            </h3>
            <button type="button" class="btn btn-icon" (click)="cancelEdit()" aria-label="Cancelar edição">
              <app-icon name="x" [size]="16" />
            </button>
          </div>
          <div class="grid-3">
            <div class="field">
              <label class="field-label">Data e horário</label>
              <input type="datetime-local" [(ngModel)]="editTimestampLocal" />
            </div>
            <div class="field">
              <label class="field-label">Duração (min)</label>
              <input type="number" min="0" [(ngModel)]="editDurationMinutes" placeholder="Ex.: 30" />
            </div>
            <div class="field">
              <label class="field-label">Cuidador</label>
              <input type="text" [(ngModel)]="editRecordedByName" />
            </div>
          </div>
          <div class="field">
            <label class="field-label">Observações</label>
            <input type="text" [(ngModel)]="editNotes" placeholder="Observações clínicas ou da rotina" />
          </div>
          <div class="row" style="margin-top: 0.35rem;">
            <button type="button" class="btn btn-primary btn-sm" (click)="saveEditedEvent()">Salvar alterações</button>
            <button type="button" class="btn btn-sm btn-ghost" (click)="cancelEdit()">Cancelar</button>
          </div>
        </div>
      }

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Horário</th>
              <th>Categoria</th>
              <th>Resumo</th>
              <th>Observações</th>
              <th class="no-print" style="text-align: right;">Ações</th>
            </tr>
          </thead>
          <tbody>
            @if (paginatedEvents().length === 0) {
              <tr>
                <td colspan="5" style="padding: 1.5rem 0.6rem; text-align: center; color: var(--text-secondary);">
                  Nenhum registro encontrado para o filtro selecionado.
                </td>
              </tr>
            } @else {
              @for (ev of paginatedEvents(); track ev.id) {
                <tr>
                  <td class="tabular" style="font-weight: 600; white-space: nowrap;">
                    {{ ev.timestamp | date:'dd/MM HH:mm' }}
                  </td>
                  <td>
                    <span class="topic-pill" [attr.data-topic]="getCategoryDotClass(ev.category)">
                      <span class="cat-dot" [class]="getCategoryDotClass(ev.category)" aria-hidden="true"></span>
                      <span>{{ getCategoryLabel(ev.category) }}</span>
                    </span>
                  </td>
                  <td style="font-weight: 500;">
                    {{ formatEventDetails(ev) }}
                  </td>
                  <td>
                    @if (ev.clinicalFlags.isRedFlagAlert) {
                      <span class="status-pill critical">
                        <app-icon name="alert-triangle" [size]="14" />
                        <span>{{ ev.clinicalFlags.alertMessage }}</span>
                      </span>
                    } @else {
                      <span class="text-sm text-secondary">{{ ev.notes || 'Sem observações' }}</span>
                    }
                  </td>
                  <td class="no-print" style="white-space: nowrap; text-align: right;">
                    <div style="display: inline-flex; gap: 0.15rem;">
                      <button
                        type="button"
                        class="btn btn-icon"
                        (click)="startEdit(ev)"
                        title="Alterar registro"
                        aria-label="Alterar registro">
                        <app-icon name="edit" [size]="15" />
                      </button>
                      <button
                        type="button"
                        class="btn btn-icon"
                        style="color: var(--semantic-critical);"
                        (click)="removeEvent(ev.id)"
                        title="Excluir registro"
                        aria-label="Excluir registro">
                        <app-icon name="trash" [size]="15" />
                      </button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      <div class="pagination-bar no-print">
        <div class="row text-secondary">
          <span class="tabular">
            Exibindo <strong>{{ pageStartItem() }} a {{ pageEndItem() }}</strong> de <strong>{{ filteredEvents().length }}</strong>
          </span>
          <label class="row" style="gap: 0.4rem;">
            <span>Por página:</span>
            <select
              class="input-field page-size-select"
              [ngModel]="pageSize()"
              (ngModelChange)="onPageSizeChange($event)"
              aria-label="Itens por página">
              @for (size of pageSizeOptions; track size) {
                <option [ngValue]="size">{{ size }}</option>
              }
            </select>
          </label>
        </div>

        <div class="row" style="gap: 0.25rem;">
          <button
            type="button"
            class="btn btn-icon"
            [disabled]="effectivePage() <= 1"
            (click)="goToPage(1)"
            aria-label="Primeira página">
            <app-icon name="chevrons-left" [size]="16" />
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost"
            [disabled]="effectivePage() <= 1"
            (click)="prevPage()">
            <app-icon name="chevron-left" [size]="15" />
            <span>Anterior</span>
          </button>
          <span class="tabular" style="font-weight: 600; padding: 0 0.35rem;">
            {{ effectivePage() }} / {{ totalPages() }}
          </span>
          <button
            type="button"
            class="btn btn-sm btn-ghost"
            [disabled]="effectivePage() >= totalPages()"
            (click)="nextPage()">
            <span>Próxima</span>
            <app-icon name="chevron-right" [size]="15" />
          </button>
          <button
            type="button"
            class="btn btn-icon"
            [disabled]="effectivePage() >= totalPages()"
            (click)="goToPage(totalPages())"
            aria-label="Última página">
            <app-icon name="chevrons-right" [size]="16" />
          </button>
        </div>
      </div>
    </section>
  `
})
export class TimelineFeedComponent {
  readonly store = inject(RoutineStore);
  readonly babyStore = inject(BabyStore);
  readonly editingEvent = signal<RoutineEventModel | null>(null);
  readonly categoryFilter = signal<string>('ALL');

  readonly pageSizeOptions = [10, 25, 50, 100];
  readonly pageSize = signal<number>(25);
  readonly currentPage = signal<number>(1);

  readonly activeTimelineTopic = computed<string>(() => {
    switch (this.categoryFilter()) {
      case 'Sleep': return 'sleep';
      case 'Feeding': return 'feeding';
      case 'Diaper': return 'diaper';
      case 'Medication': return 'health';
      default: return 'timeline';
    }
  });

  readonly activeTimelineTopicLabel = computed<string>(() => {
    switch (this.categoryFilter()) {
      case 'Sleep': return 'Sono';
      case 'Feeding': return 'Alimentação';
      case 'Diaper': return 'Fraldas';
      case 'Medication': return 'Saúde';
      default: return 'Todos os tópicos';
    }
  });

  readonly filteredEvents = computed(() => {
    const all = this.store.events();
    const cat = this.categoryFilter();
    return cat === 'ALL' ? all : all.filter(e => e.category === cat);
  });

  readonly totalPages = computed(() => {
    const total = this.filteredEvents().length;
    const size = this.pageSize();
    return Math.max(1, Math.ceil(total / size));
  });

  readonly effectivePage = computed(() => {
    return Math.min(Math.max(1, this.currentPage()), this.totalPages());
  });

  readonly paginatedEvents = computed(() => {
    const list = this.filteredEvents();
    const size = this.pageSize();
    const page = this.effectivePage();
    const start = (page - 1) * size;
    return list.slice(start, start + size);
  });

  readonly pageStartItem = computed(() => {
    const total = this.filteredEvents().length;
    if (total === 0) return 0;
    return (this.effectivePage() - 1) * this.pageSize() + 1;
  });

  readonly pageEndItem = computed(() => {
    const total = this.filteredEvents().length;
    if (total === 0) return 0;
    return Math.min(total, this.effectivePage() * this.pageSize());
  });

  editTimestampLocal = '';
  editDurationMinutes: number | undefined = undefined;
  editRecordedByName = '';
  editNotes = '';

  setCategoryFilter(cat: string): void {
    this.categoryFilter.set(cat);
    this.currentPage.set(1);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(Number(size) || 25);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    const target = Math.min(Math.max(1, page), this.totalPages());
    this.currentPage.set(target);
  }

  prevPage(): void {
    this.goToPage(this.effectivePage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.effectivePage() + 1);
  }

  printFilteredTable(): void {
    const events = this.filteredEvents();
    const filterKey = this.categoryFilter();
    const filterLabel = filterKey === 'ALL' ? 'Todos os registros' : this.getCategoryLabel(filterKey);
    const babyName = this.babyStore.activeBaby()?.name || 'Bebê';
    const printedAt = new Date().toLocaleString('pt-BR');

    const rowsHtml = events
      .map(ev => {
        const dt = new Date(ev.timestamp);
        const pad = (n: number) => n.toString().padStart(2, '0');
        const formattedDate = `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}/${dt.getFullYear()} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
        const category = this.getCategoryLabel(ev.category);
        const details = this.escapeHtml(this.formatEventDetails(ev));
        const statusNotes = ev.clinicalFlags?.isRedFlagAlert
          ? `ALERTA: ${this.escapeHtml(ev.clinicalFlags.alertMessage ?? '')}`
          : this.escapeHtml(ev.notes || 'Sem observações');

        return `
          <tr>
            <td class="tabular">${formattedDate}</td>
            <td>${this.escapeHtml(category)}</td>
            <td><strong>${details}</strong></td>
            <td>${statusNotes}</td>
          </tr>
        `;
      })
      .join('');

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Linha do Tempo de Registros · ${this.escapeHtml(babyName)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #122126;
      background: #ffffff;
      margin: 24px;
      font-size: 13px;
    }
    .header {
      margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid #122126;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 8px;
    }
    h1 { font-size: 18px; margin: 0 0 4px 0; }
    .meta { font-size: 12px; color: #44545A; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border-bottom: 1px solid #DCE3E1; padding: 8px 6px; text-align: left; vertical-align: top; }
    th { border-bottom: 1.5px solid #122126; font-weight: 600; background: #F6F8F7; }
    .tabular { font-variant-numeric: tabular-nums; white-space: nowrap; font-weight: 600; }
    @media print { body { margin: 10mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Caderneta do Bebê · ${this.escapeHtml(babyName)}</h1>
      <div class="meta">Filtro: <strong>${this.escapeHtml(filterLabel)}</strong> · Total: <strong>${events.length}</strong> registro(s)</div>
    </div>
    <div class="meta">Impresso em ${this.escapeHtml(printedAt)}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Horário</th>
        <th>Categoria</th>
        <th>Resumo</th>
        <th>Observações</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const printWin = iframe.contentWindow;
    setTimeout(() => {
      printWin.focus();
      printWin.print();
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1000);
    }, 150);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  startEdit(ev: RoutineEventModel): void {
    this.editingEvent.set(ev);
    const dt = new Date(ev.timestamp);
    const pad = (n: number) => n.toString().padStart(2, '0');
    this.editTimestampLocal = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    this.editDurationMinutes = ev.durationMinutes;
    this.editRecordedByName = ev.recordedByName;
    this.editNotes = ev.notes ?? '';
  }

  cancelEdit(): void {
    this.editingEvent.set(null);
  }

  async saveEditedEvent(): Promise<void> {
    const ev = this.editingEvent();
    if (!ev) return;

    await this.store.updateRoutineEvent(ev.id, {
      category: ev.category,
      timestamp: this.editTimestampLocal ? new Date(this.editTimestampLocal).toISOString() : ev.timestamp,
      durationMinutes: this.editDurationMinutes,
      recordedByName: this.editRecordedByName,
      notes: this.editNotes,
      details: ev.details
    });
    this.editingEvent.set(null);
  }

  async removeEvent(eventId: string): Promise<void> {
    await this.store.deleteRoutineEvent(eventId);
  }

  getCategoryLabel(cat: string): string {
    switch (cat) {
      case 'Sleep': return 'Sono';
      case 'Feeding': return 'Alimentação';
      case 'Diaper': return 'Fralda';
      case 'Medication': return 'Saúde';
      case 'Bath': return 'Banho';
      case 'WakeUp': return 'Despertar';
      default: return cat;
    }
  }

  getCategoryDotClass(cat: string): string {
    switch (cat) {
      case 'Sleep':
      case 'WakeUp': return 'sleep';
      case 'Feeding': return 'feeding';
      case 'Diaper':
      case 'Bath': return 'diaper';
      case 'Medication': return 'health';
      default: return 'milestone';
    }
  }

  formatEventDetails(ev: RoutineEventModel): string {
    const d = ev.details;
    if (ev.category === 'Diaper') {
      const code = `${d.state ?? 'U'}${d.volumeLevel ?? 2}`;
      const color = d.stoolColor ? ` · Cor: ${d.stoolColor}` : '';
      return `Fralda ${code}${color}`;
    }
    if (ev.category === 'Sleep') {
      const type = d.sleepType === 'NightSleep' ? 'Sono noturno' : 'Soneca';
      const dur = ev.durationMinutes ? ` (${ev.durationMinutes} min)` : '';
      return `${type}${dur} · ${d.sleepLocation ?? 'Berço'}`;
    }
    if (ev.category === 'Feeding') {
      if (d.feedingType === 'Solids' && d.solidsDetails) {
        const fg = d.solidsDetails.foodGroups;
        const items = [
          ...(fg.fruitsAndVegetables ?? []),
          ...(fg.cerealsAndTubers ?? []),
          ...(fg.legumes ?? []),
          ...(fg.animalProtein ?? [])
        ].join(', ');
        return `Prato (${d.solidsDetails.mealType}): ${items}`;
      }
      if (d.breastfeedingDetails) {
        const bf = d.breastfeedingDetails;
        const side = bf.lastSideOffered === 'Left' ? 'Mama esq.' : bf.lastSideOffered === 'Right' ? 'Mama dir.' : 'Ambas';
        return `${side} (${ev.durationMinutes ?? 15} min)`;
      }
      if (d.formulaVolumeMl) {
        return `${d.feedingType === 'Formula' ? 'Fórmula' : 'Leite extraído'} (${d.formulaVolumeMl} mL)`;
      }
      return `Alimentação (${ev.durationMinutes ?? 15} min)`;
    }
    if (ev.category === 'Medication') {
      return `${d.medicationName ?? 'Medicação'} · ${d.dosageGiven ?? d.dosageMg + 'mg'}`;
    }
    if (ev.category === 'WakeUp') {
      return 'Despertar matinal';
    }
    return ev.notes ?? 'Registro';
  }
}
