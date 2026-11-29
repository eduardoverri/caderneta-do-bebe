import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BabyStore, DevelopmentSurveillanceRecord } from '../../../../core/state/baby.store';
import { RoutineStore, MilestoneItem } from '../../../../core/state/routine.store';
import { BabyAgePipe } from '../../../../shared/pipes/baby-age.pipe';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-milestone-timeline-tree',
  standalone: true,
  imports: [FormsModule, BabyAgePipe, OfficialReferenceComponent],
  styles: [`
    .tri-toggle {
      display: inline-flex;
      padding: 0.2rem;
      border-radius: var(--radius-sm);
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, transparent);
      gap: 0.15rem;
      flex-shrink: 0;
    }

    .tri-btn {
      min-width: 42px;
      min-height: 32px;
      padding: 0.2rem 0.6rem;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--text-secondary);
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      transition: background-color 150ms var(--ease-out), color 150ms var(--ease-out);
    }

    .tri-btn.ok {
      background: var(--semantic-ok-bg);
      color: var(--semantic-ok-ink);
    }

    .tri-btn.critical {
      background: var(--semantic-critical-bg);
      color: var(--semantic-critical-ink);
    }

    .tri-btn.warning {
      background: var(--semantic-warning-bg);
      color: var(--semantic-warning-ink);
    }

    .board-img {
      width: 100%;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-hairline);
      margin-top: 0.5rem;
      display: block;
    }
  `],
  template: `
    @if (babyStore.activeBaby(); as baby) {
      <div class="stack" data-topic="milestone">
        <section class="surface row-between">
          <div>
            <div class="topic-eyebrow">
              <span class="cat-dot milestone" aria-hidden="true"></span>
              <span>Desenvolvimento · Marcos e M-CHAT</span>
            </div>
            <h2 class="section-title">
              {{ baby.developmentSurveillance?.overallClassification || 'Desenvolvimento adequado' }}
            </h2>
            <p class="section-subtitle">
              Vigilância do desenvolvimento infantil · {{ baby | babyAge }} · Legenda: P (Presente), A (Ausente), NV (Não verificado)
            </p>
          </div>
        </section>

        <div class="tabs-underline" role="tablist" aria-label="Áreas de vigilância do desenvolvimento">
          <button
            type="button"
            role="tab"
            class="tab-underline-btn"
            [attr.aria-selected]="activeSection() === 'MARCOS'"
            [class.active]="activeSection() === 'MARCOS'"
            (click)="activeSection.set('MARCOS')">
            Marcos por idade
          </button>
          <button
            type="button"
            role="tab"
            class="tab-underline-btn"
            [attr.aria-selected]="activeSection() === 'RISCO_FENOTIPO'"
            [class.active]="activeSection() === 'RISCO_FENOTIPO'"
            (click)="activeSection.set('RISCO_FENOTIPO')">
            Fatores de risco e 6–10a
          </button>
          <button
            type="button"
            role="tab"
            class="tab-underline-btn"
            [attr.aria-selected]="activeSection() === 'MCHAT'"
            [class.active]="activeSection() === 'MCHAT'"
            (click)="activeSection.set('MCHAT')">
            Triagem M-CHAT-R/F™
          </button>
          <button
            type="button"
            role="tab"
            class="tab-underline-btn"
            [attr.aria-selected]="activeSection() === 'QUADROS_OFICIAIS'"
            [class.active]="activeSection() === 'QUADROS_OFICIAIS'"
            (click)="activeSection.set('QUADROS_OFICIAIS')">
            Quadros oficiais
          </button>
        </div>

        @if (activeSection() === 'MARCOS') {
          <section class="surface stack">
            <div class="choice-grid">
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === '0_A_6_MESES'" (click)="ageGroupFilter.set('0_A_6_MESES')">
                0 a 6 meses (1–12)
              </button>
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === '6_A_18_MESES'" (click)="ageGroupFilter.set('6_A_18_MESES')">
                6 a 18 meses (13–24)
              </button>
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === '18_A_42_MESES'" (click)="ageGroupFilter.set('18_A_42_MESES')">
                18 a 42 meses (25–36)
              </button>
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === '42_A_60_MESES'" (click)="ageGroupFilter.set('42_A_60_MESES')">
                42 a 60 meses (37–44)
              </button>
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === '60_A_72_MESES'" (click)="ageGroupFilter.set('60_A_72_MESES')">
                60 a 72 meses (45–52)
              </button>
              <button type="button" class="choice-btn" [class.selected]="ageGroupFilter() === 'ALL'" (click)="ageGroupFilter.set('ALL')">
                Todos ({{ routineStore.milestones().length }})
              </button>
            </div>

            <div class="clean-list">
              @for (m of filteredMilestones(); track m.milestoneCode) {
                <div class="clean-list-item row-between" style="align-items: flex-start;">
                  <div style="flex: 1; min-width: 240px;">
                    <div class="text-sm text-muted tabular">
                      @if (m.cadernetaNumber) { <span>Marco {{ m.cadernetaNumber }} · </span> }
                      <span>{{ m.ageRangeLabel }}</span>
                    </div>
                    <div style="font-weight: 600; margin-top: 0.1rem;">{{ m.title }}</div>
                    <p class="text-sm text-secondary prose" style="margin-top: 0.2rem;">
                      {{ m.howToInvestigate || m.description }}
                    </p>
                  </div>

                  <div class="tri-toggle" role="group" [attr.aria-label]="'Situação do marco ' + m.title">
                    <button
                      type="button"
                      class="tri-btn"
                      [class.ok]="m.status === 'Achieved' || m.officialCode === 'P'"
                      (click)="routineStore.updateMilestoneStatus(m.milestoneCode, 'Achieved', 'Marco presente (P)', 'P')">
                      P
                    </button>
                    <button
                      type="button"
                      class="tri-btn"
                      [class.critical]="m.officialCode === 'A'"
                      (click)="routineStore.updateMilestoneStatus(m.milestoneCode, 'NotStarted', 'Marco ausente (A)', 'A')">
                      A
                    </button>
                    <button
                      type="button"
                      class="tri-btn"
                      [class.warning]="m.officialCode === 'NV' || (m.status === 'InProgress' && m.officialCode !== 'A')"
                      (click)="routineStore.updateMilestoneStatus(m.milestoneCode, 'InProgress', 'Marco não verificado (NV)', 'NV')">
                      NV
                    </button>
                  </div>
                </div>
              }
            </div>

            <details class="info-disclosure">
              <summary>Critérios de tomada de decisão do desenvolvimento (p. 79 e 80)</summary>
              <div class="info-disclosure-body prose">
                <ul>
                  <li><strong>Desenvolvimento adequado:</strong> todos os marcos presentes para a faixa etária. Elogiar a família e seguir acompanhamento.</li>
                  <li><strong>Alerta para o desenvolvimento:</strong> ausência de 1 ou mais marcos na faixa atual ou fator de risco. Orientar estímulo com afeto e reavaliar em 30 dias.</li>
                  <li><strong>Provável atraso:</strong> PC &lt;-2Z ou &gt;+2Z, 3 ou mais alterações fenotípicas ou ausência de marco de faixa etária anterior. Encaminhar à rede especializada.</li>
                </ul>
                <app-official-reference page="p. 78 a 85" />
              </div>
            </details>
          </section>
        }

        @if (activeSection() === 'RISCO_FENOTIPO') {
          @if (baby.developmentSurveillance; as surv) {
            <section class="surface stack">
              <div class="grid-2">
                <div class="surface-subtle stack-sm">
                  <h3 class="text-body" style="font-weight: 700;">Fatores de risco (p. 78)</h3>
                  @for (rf of surv.riskFactors; track rf.code) {
                    <label class="check-option text-sm">
                      <input type="checkbox" [(ngModel)]="rf.present" />
                      <span>{{ rf.label }}</span>
                    </label>
                  }
                </div>

                <div class="surface-subtle stack-sm">
                  <h3 class="text-body" style="font-weight: 700;">Alterações fenotípicas (p. 78 e 80)</h3>
                  @for (ph of surv.phenotypicAlterations; track ph.code) {
                    <label class="check-option text-sm">
                      <input type="checkbox" [(ngModel)]="ph.present" />
                      <span>{{ ph.label }}</span>
                    </label>
                  }
                </div>
              </div>

              <div class="surface-subtle stack-sm">
                <h3 class="text-body" style="font-weight: 700;">Desenvolvimento escolar e social · 6 a 10 anos (p. 86)</h3>
                <div class="row">
                  <input type="text" class="input-field" style="max-width: 170px;" [(ngModel)]="newNoteAgeBand" placeholder="Faixa (6–7 anos)" />
                  <input type="text" class="input-field" style="flex: 1; min-width: 220px;" [(ngModel)]="newNoteObservation" placeholder="Aprendizagem, leitura, escrita e socialização" />
                  <button type="button" class="btn btn-sm" (click)="addNote6To10(surv)">Adicionar</button>
                </div>
                @if ((surv.notes6To10Years || []).length > 0) {
                  <div class="clean-list" style="margin-top: 0.35rem;">
                    @for (n of surv.notes6To10Years; track n.ageBand + '-' + n.observations) {
                      <div class="clean-list-item text-sm">
                        <strong>{{ n.ageBand }}:</strong> {{ n.observations }}
                      </div>
                    }
                  </div>
                }
              </div>

              <div>
                <button type="button" class="btn btn-primary" (click)="saveSurveillance(surv)">
                  Salvar avaliação de risco e fenótipo
                </button>
              </div>
            </section>
          }
        }

        @if (activeSection() === 'MCHAT') {
          @if (baby.developmentSurveillance; as surv) {
            <section class="surface stack">
              <div class="row-between">
                <div>
                  <h2 class="section-title">Triagem M-CHAT-R/F™ (16 a 30 meses · p. 87)</h2>
                  <p class="section-subtitle">
                    Nas questões 2, 5 e 12, "Sim" indica risco; nas demais, "Não" indica risco.
                  </p>
                </div>
                <span
                  class="status-pill tabular"
                  [class.ok]="mchatRiskCount() <= 2"
                  [class.warning]="mchatRiskCount() > 2 && mchatRiskCount() <= 7"
                  [class.critical]="mchatRiskCount() > 7">
                  Escore: {{ mchatRiskCount() }}/20 · {{ mchatRiskClassification() }}
                </span>
              </div>

              <div class="clean-list">
                @for (q of surv.mChatRQuestions; track q.number) {
                  <div class="clean-list-item row-between" style="align-items: flex-start;">
                    <div style="flex: 1; min-width: 240px;">
                      <div style="font-weight: 600;">{{ q.number }}. {{ q.questionText }}</div>
                      @if (q.exampleText) {
                        <p class="text-sm text-secondary" style="margin-top: 0.15rem;">{{ q.exampleText }}</p>
                      }
                    </div>
                    <div class="tri-toggle">
                      <button
                        type="button"
                        class="tri-btn"
                        [class.ok]="q.answer === 'Sim' && !q.reverseScored"
                        [class.critical]="q.answer === 'Sim' && q.reverseScored"
                        (click)="q.answer = 'Sim'">
                        Sim
                      </button>
                      <button
                        type="button"
                        class="tri-btn"
                        [class.ok]="q.answer === 'Não' && q.reverseScored"
                        [class.critical]="q.answer === 'Não' && !q.reverseScored"
                        (click)="q.answer = 'Não'">
                        Não
                      </button>
                    </div>
                  </div>
                }
              </div>

              <div>
                <button type="button" class="btn btn-primary" (click)="saveSurveillance(surv)">
                  Salvar resultado M-CHAT-R/F™
                </button>
              </div>
            </section>
          }
        }

        @if (activeSection() === 'QUADROS_OFICIAIS') {
          <section class="surface">
            <div class="grid-2">
              <div>
                <h3 class="text-body" style="font-weight: 700;">Instrumento de avaliação integral (p. 80)</h3>
                <img src="imagens/p082_pag080_instrumento_avaliacao_desenvolvimento.jpg" alt="Instrumento pág. 80" class="board-img" loading="lazy" />
              </div>
              <div>
                <h3 class="text-body" style="font-weight: 700;">Marcos 1 a 12 · 0 a 6 meses (p. 81)</h3>
                <img src="imagens/p083_pag081_marcos_0a6meses.jpg" alt="Marcos 0 a 6 meses pág. 81" class="board-img" loading="lazy" />
              </div>
              <div>
                <h3 class="text-body" style="font-weight: 700;">Marcos 13 a 24 · 6 a 18 meses (p. 82)</h3>
                <img src="imagens/p084_pag082_marcos_6a18meses.jpg" alt="Marcos 6 a 18 meses pág. 82" class="board-img" loading="lazy" />
              </div>
              <div>
                <h3 class="text-body" style="font-weight: 700;">Marcos 25 a 36 · 18 a 42 meses (p. 83)</h3>
                <img src="imagens/p085_pag083_marcos_18a42meses.jpg" alt="Marcos 18 a 42 meses pág. 83" class="board-img" loading="lazy" />
              </div>
              <div>
                <h3 class="text-body" style="font-weight: 700;">Marcos 37 a 44 · 42 a 60 meses (p. 84)</h3>
                <img src="imagens/p086_pag084_marcos_42a60meses.jpg" alt="Marcos 42 a 60 meses pág. 84" class="board-img" loading="lazy" />
              </div>
              <div>
                <h3 class="text-body" style="font-weight: 700;">Marcos 45 a 52 · 60 a 72 meses (p. 85)</h3>
                <img src="imagens/p087_pag085_marcos_60a72meses.jpg" alt="Marcos 60 a 72 meses pág. 85" class="board-img" loading="lazy" />
              </div>
            </div>
          </section>
        }
      </div>
    }
  `
})
export class MilestoneTimelineTreeComponent {
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);

  readonly activeSection = signal<'MARCOS' | 'RISCO_FENOTIPO' | 'MCHAT' | 'QUADROS_OFICIAIS'>('MARCOS');
  readonly ageGroupFilter = signal<'ALL' | '0_A_6_MESES' | '6_A_18_MESES' | '18_A_42_MESES' | '42_A_60_MESES' | '60_A_72_MESES'>('0_A_6_MESES');

  newNoteAgeBand = '6 a 8 anos';
  newNoteObservation = '';

  readonly filteredMilestones = computed<MilestoneItem[]>(() => {
    const all = this.routineStore.milestones();
    const filter = this.ageGroupFilter();
    if (filter === 'ALL') return all;
    if (filter === '0_A_6_MESES') return all.filter(m => (m.cadernetaNumber && m.cadernetaNumber >= 1 && m.cadernetaNumber <= 12) || (!m.cadernetaNumber && (m.expectedAgeMonths ?? 0) <= 6));
    if (filter === '6_A_18_MESES') return all.filter(m => (m.cadernetaNumber && m.cadernetaNumber >= 13 && m.cadernetaNumber <= 24) || (!m.cadernetaNumber && (m.expectedAgeMonths ?? 0) > 6 && (m.expectedAgeMonths ?? 0) <= 18));
    if (filter === '18_A_42_MESES') return all.filter(m => (m.cadernetaNumber && m.cadernetaNumber >= 25 && m.cadernetaNumber <= 36) || (!m.cadernetaNumber && (m.expectedAgeMonths ?? 0) > 18 && (m.expectedAgeMonths ?? 0) <= 42));
    if (filter === '42_A_60_MESES') return all.filter(m => m.cadernetaNumber && m.cadernetaNumber >= 37 && m.cadernetaNumber <= 44);
    if (filter === '60_A_72_MESES') return all.filter(m => m.cadernetaNumber && m.cadernetaNumber >= 45 && m.cadernetaNumber <= 52);
    return all;
  });

  mchatRiskCount(): number {
    const questions = this.babyStore.activeBaby().developmentSurveillance?.mChatRQuestions || [];
    let score = 0;
    for (const q of questions) {
      if (!q.answer) continue;
      if ((q.reverseScored && q.answer === 'Sim') || (!q.reverseScored && q.answer === 'Não')) {
        score++;
      }
    }
    return score;
  }

  mchatRiskClassification(): string {
    const score = this.mchatRiskCount();
    if (score <= 2) return 'Baixo risco (0–2)';
    if (score <= 7) return 'Risco moderado (3–7)';
    return 'Alto risco (8–20)';
  }

  addNote6To10(surv: DevelopmentSurveillanceRecord): void {
    if (!this.newNoteObservation.trim()) return;
    surv.notes6To10Years = [
      ...(surv.notes6To10Years || []),
      {
        ageBand: this.newNoteAgeBand || '6 a 10 anos',
        observations: this.newNoteObservation.trim(),
        updatedAt: new Date().toISOString()
      }
    ];
    this.newNoteObservation = '';
  }

  async saveSurveillance(surv: DevelopmentSurveillanceRecord): Promise<void> {
    await this.routineStore.updateDevelopmentSurveillance(surv);
  }
}
