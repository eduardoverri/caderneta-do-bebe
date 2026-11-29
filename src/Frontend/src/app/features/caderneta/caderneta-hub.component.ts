import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { LoadingOverlayService } from '../../core/services/loading-overlay.service';
import {
  AddressChangeRecord,
  AgendaEntryRecord,
  BabyStore,
  CadernetaNoteRecord,
  ChildIdentification,
  DentalRecord,
  NeonatalScreeningRecord,
  PrenatalBirthRecord,
  RoutineConsultationRecord,
  SchoolLifeRecord,
  SocialAssistanceRecord,
  SupplementationRecord
} from '../../core/state/baby.store';
import { RoutineStore } from '../../core/state/routine.store';
import { OfficialReferenceComponent } from '../../shared/components/official-reference/official-reference.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

type CadernetaSectionTab =
  | 'identificacao'
  | 'prenatal'
  | 'consultas'
  | 'odonto_supl'
  | 'guias';

@Component({
  selector: 'app-caderneta-hub',
  standalone: true,
  imports: [FormsModule, DatePipe, OfficialReferenceComponent, IconComponent],
  styles: [`
    .caderneta-masthead {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid var(--border-hairline);
    }

    .caderneta-title {
      font-family: var(--font-editorial);
      font-size: clamp(1.5rem, 2.8vw, 2rem);
      font-weight: 600;
      line-height: 1.15;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }

    .odontogram-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.45rem;
    }

    @media (min-width: 560px) {
      .odontogram-grid {
        grid-template-columns: repeat(5, 1fr);
      }
    }

    .tooth-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 0.6rem 0.4rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-hairline);
      background: var(--bg-surface);
      color: var(--text-primary);
      cursor: pointer;
      text-align: center;
      font-size: var(--text-sm);
      transition: border-color 150ms var(--ease-out), background-color 150ms var(--ease-out);
    }

    .tooth-btn:hover {
      border-color: var(--border-strong);
      background: var(--bg-surface-subtle);
    }

    .tooth-btn.erupted {
      border-color: var(--semantic-ok);
      background: var(--semantic-ok-bg);
      color: var(--semantic-ok-ink);
    }

    .tooth-btn.decayed {
      border-color: var(--semantic-critical);
      background: var(--semantic-critical-bg);
      color: var(--semantic-critical-ink);
    }

    .guide-img {
      width: 100%;
      max-width: 440px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-hairline);
      display: block;
    }

    .sub-heading {
      font-size: var(--text-body);
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: var(--space-2);
    }
  `],
  template: `
    <div class="stack" data-topic="caderneta">
      <header class="caderneta-masthead">
        <div>
          <div class="topic-eyebrow">
            <span class="cat-dot caderneta" aria-hidden="true"></span>
            <span>Caderneta da Criança · Documento oficial</span>
          </div>
          <h1 class="caderneta-title">Caderneta da Criança</h1>
          <p class="section-subtitle">
            Passaporte da Cidadania de <strong>{{ babyStore.activeBaby().name }}</strong> · 5ª edição oficial do Ministério da Saúde
          </p>
        </div>
        <app-official-reference page="Parte I (p. 4–66) e Parte II (p. 68–108)" />
      </header>

      <div class="tabs-underline" role="tablist" aria-label="Seções da Caderneta da Criança">
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="subTab() === 'identificacao'"
          [class.active]="subTab() === 'identificacao'"
          (click)="subTab.set('identificacao')">
          Identificação e social
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="subTab() === 'prenatal'"
          [class.active]="subTab() === 'prenatal'"
          (click)="subTab.set('prenatal')">
          Pré-natal, parto e triagens
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="subTab() === 'consultas'"
          [class.active]="subTab() === 'consultas'"
          (click)="subTab.set('consultas')">
          10 consultas e agenda
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="subTab() === 'odonto_supl'"
          [class.active]="subTab() === 'odonto_supl'"
          (click)="subTab.set('odonto_supl')">
          Odonto e suplementos
        </button>
        <button
          type="button"
          role="tab"
          class="tab-underline-btn"
          [attr.aria-selected]="subTab() === 'guias'"
          [class.active]="subTab() === 'guias'"
          (click)="subTab.set('guias')">
          Guias ilustrados
        </button>
      </div>

      <!-- ABA 1: IDENTIFICAÇÃO, ENDEREÇO, ASSISTÊNCIA SOCIAL, ESCOLA E DIREITOS -->
      @if (subTab() === 'identificacao') {
        <details class="section-accordion" open>
          <summary>Identificação da criança (p. 4)</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <div class="field">
                <label class="field-label">Nome completo da criança</label>
                <input type="text" [(ngModel)]="babyName" />
              </div>
              <div class="field">
                <label class="field-label">Data de nascimento</label>
                <input type="date" [(ngModel)]="babyBirthDate" />
              </div>
              <div class="field">
                <label class="field-label">Município de nascimento</label>
                <input type="text" [(ngModel)]="identification.birthMunicipality" placeholder="Ex.: São Paulo - SP" />
              </div>
              <div class="field">
                <label class="field-label">Nome da mãe</label>
                <input type="text" [(ngModel)]="identification.motherName" />
              </div>
              <div class="field">
                <label class="field-label">Nome do pai</label>
                <input type="text" [(ngModel)]="identification.fatherName" />
              </div>
              <div class="field">
                <label class="field-label">Nome do responsável</label>
                <input type="text" [(ngModel)]="identification.guardianName" />
              </div>
              <div class="field">
                <label class="field-label">Raça / cor</label>
                <select [(ngModel)]="identification.raceColor">
                  <option value="Branca">Branca</option>
                  <option value="Preta">Preta</option>
                  <option value="Parda">Parda</option>
                  <option value="Amarela">Amarela</option>
                  <option value="Indígena">Indígena</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Etnia (povos indígenas)</label>
                <input type="text" [(ngModel)]="identification.ethnicity" placeholder="Se aplicável" />
              </div>
              <div class="field">
                <label class="field-label">Tipo sanguíneo</label>
                <input type="text" [(ngModel)]="babyBloodType" placeholder="Ex.: O+" />
              </div>
              <div class="field">
                <label class="field-label">Cartão Nacional de Saúde (CNS)</label>
                <input type="text" class="tabular" [(ngModel)]="identification.cnsNumber" placeholder="15 dígitos do Cartão SUS" />
              </div>
              <div class="field">
                <label class="field-label">Nº Declaração de Nascido Vivo (DNV)</label>
                <input type="text" class="tabular" [(ngModel)]="identification.dnvNumber" />
              </div>
              <div class="field">
                <label class="field-label">Nº Registro Civil de Nascimento (RCN)</label>
                <input type="text" class="tabular" [(ngModel)]="identification.birthCertificateNumber" />
              </div>
              <div class="field">
                <label class="field-label">CPF da criança</label>
                <input type="text" class="tabular" [(ngModel)]="identification.cpf" placeholder="000.000.000-00" />
              </div>
              <div class="field">
                <label class="field-label">Endereço residencial</label>
                <input type="text" [(ngModel)]="identification.address" />
              </div>
              <div class="field">
                <label class="field-label">Ponto de referência</label>
                <input type="text" [(ngModel)]="identification.referencePoint" />
              </div>
              <div class="field">
                <label class="field-label">Telefone</label>
                <input type="text" class="tabular" [(ngModel)]="identification.phone" />
              </div>
              <div class="field">
                <label class="field-label">CEP</label>
                <input type="text" class="tabular" [(ngModel)]="identification.cep" />
              </div>
              <div class="field">
                <label class="field-label">Bairro / localidade</label>
                <input type="text" [(ngModel)]="identification.neighborhood" />
              </div>
              <div class="field">
                <label class="field-label">Cidade</label>
                <input type="text" [(ngModel)]="identification.city" />
              </div>
              <div class="field">
                <label class="field-label">Estado (UF)</label>
                <input type="text" [(ngModel)]="identification.state" />
              </div>
              <div class="field">
                <label class="field-label">Unidade Básica de Saúde (UBS)</label>
                <input type="text" [(ngModel)]="identification.ubsName" />
              </div>
              <div class="field">
                <label class="field-label">DSEI / Polo-Base de Saúde Indígena</label>
                <input type="text" [(ngModel)]="identification.dseiPoloBase" />
              </div>
              <div class="field">
                <label class="field-label">Pediatra / profissional de referência</label>
                <input type="text" [(ngModel)]="pediatricianName" />
              </div>
              <div class="field">
                <label class="field-label">CRM / registro profissional</label>
                <input type="text" class="tabular" [(ngModel)]="pediatricianCrm" />
              </div>
            </div>

            <div>
              <button type="button" class="btn btn-primary" (click)="saveIdentificationAndSocial()">
                Salvar identificação (p. 4)
              </button>
            </div>
          </div>
        </details>

        <details class="section-accordion">
          <summary>Mudanças de endereço e UBS (p. 5) · {{ addressHistory.length }} registro(s)</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <input type="text" [(ngModel)]="newAddress.address" placeholder="Novo endereço" />
              <input type="text" [(ngModel)]="newAddress.referencePoint" placeholder="Ponto de referência" />
              <input type="text" [(ngModel)]="newAddress.phone" placeholder="Telefone" />
              <input type="text" [(ngModel)]="newAddress.cep" placeholder="CEP" />
              <input type="text" [(ngModel)]="newAddress.neighborhood" placeholder="Bairro / localidade" />
              <input type="text" [(ngModel)]="newAddress.city" placeholder="Cidade / UF" />
              <input type="text" [(ngModel)]="newAddress.ubsName" placeholder="UBS que passa a frequentar" />
              <button type="button" class="btn btn-primary" (click)="addAddressChange()">
                <app-icon name="plus" [size]="15" />
                <span>Registrar mudança</span>
              </button>
            </div>

            @if (addressHistory.length > 0) {
              <div class="clean-list">
                @for (addr of addressHistory; track addr.id) {
                  <div class="clean-list-item row-between">
                    <div>
                      <div style="font-weight: 600;">{{ addr.address }}</div>
                      <div class="text-sm text-secondary">
                        {{ addr.neighborhood }} · {{ addr.city }} · CEP {{ addr.cep }} · UBS: <strong>{{ addr.ubsName || '-' }}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      class="btn btn-icon"
                      style="color: var(--semantic-critical);"
                      (click)="removeAddressChange(addr.id)"
                      aria-label="Remover endereço">
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        </details>

        <details class="section-accordion">
          <summary>Dados da assistência social e programas sociais (p. 6 e 7)</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <div class="field">
                <label class="field-label">NIS da criança</label>
                <input type="text" class="tabular" [(ngModel)]="socialAssistance.childNis" />
              </div>
              <div class="field">
                <label class="field-label">NIS do responsável familiar</label>
                <input type="text" class="tabular" [(ngModel)]="socialAssistance.guardianNis" />
              </div>
              <div class="field">
                <label class="field-label">CRAS de referência</label>
                <input type="text" [(ngModel)]="socialAssistance.crasName" />
              </div>
              <div class="field">
                <label class="field-label">Telefone do CRAS</label>
                <input type="text" class="tabular" [(ngModel)]="socialAssistance.crasPhone" />
              </div>
              <div class="field" style="grid-column: span 2;">
                <label class="field-label">Endereço do CRAS</label>
                <input type="text" [(ngModel)]="socialAssistance.crasAddress" />
              </div>
            </div>

            <div class="grid-3">
              <div class="surface-subtle stack-sm">
                <label class="check-option">
                  <input type="checkbox" [(ngModel)]="socialAssistance.bolsaFamiliaEnrolled" />
                  <span>Programa Bolsa Família</span>
                </label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="text" [(ngModel)]="socialAssistance.bolsaFamiliaEntryYear" placeholder="Ano ingresso" />
                  <input type="text" [(ngModel)]="socialAssistance.bolsaFamiliaExitYear" placeholder="Ano deslig." />
                </div>
              </div>

              <div class="surface-subtle stack-sm">
                <label class="check-option">
                  <input type="checkbox" [(ngModel)]="socialAssistance.bpcEnrolled" />
                  <span>Benefício BPC</span>
                </label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="text" [(ngModel)]="socialAssistance.bpcEntryYear" placeholder="Ano ingresso" />
                  <input type="text" [(ngModel)]="socialAssistance.bpcExitYear" placeholder="Ano deslig." />
                </div>
              </div>

              <div class="surface-subtle stack-sm">
                <label class="check-option">
                  <input type="checkbox" [(ngModel)]="socialAssistance.criancaFelizEnrolled" />
                  <span>Programa Criança Feliz</span>
                </label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="text" [(ngModel)]="socialAssistance.criancaFelizEntryYear" placeholder="Ano ingresso" />
                  <input type="text" [(ngModel)]="socialAssistance.criancaFelizExitYear" placeholder="Ano deslig." />
                </div>
              </div>
            </div>

            <div class="stack-sm">
              <h3 class="sub-heading">Anotações da assistência social (p. 7)</h3>
              <div class="row">
                <input type="text" [(ngModel)]="newSocialNoteText" placeholder="Nova anotação socioassistencial" style="flex: 2; min-width: 220px;" />
                <input type="text" [(ngModel)]="newSocialNoteAuthor" placeholder="Profissional / CRAS" style="flex: 1; min-width: 160px;" />
                <button type="button" class="btn btn-sm" (click)="addSocialNote()">Adicionar</button>
              </div>
              @if (socialAssistance.socialNotes.length > 0) {
                <div class="clean-list">
                  @for (sn of socialAssistance.socialNotes; track sn.id) {
                    <div class="clean-list-item row-between">
                      <span class="text-sm">
                        <strong class="tabular">{{ sn.date | date:'dd/MM/yyyy' }}:</strong> {{ sn.note }} ({{ sn.professionalOrCras }})
                      </span>
                      <button
                        type="button"
                        class="btn btn-icon"
                        style="color: var(--semantic-critical);"
                        (click)="removeSocialNote(sn.id)"
                        aria-label="Remover anotação social">
                        <app-icon name="trash" [size]="15" />
                      </button>
                    </div>
                  }
                </div>
              }
            </div>

            <div>
              <button type="button" class="btn btn-primary" (click)="saveIdentificationAndSocial()">
                Salvar assistência social (p. 6 e 7)
              </button>
            </div>
          </div>
        </details>

        <details class="section-accordion">
          <summary>Educação e vida escolar (p. 8 e 9) · {{ educationRecords.length }} registro(s)</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <input type="text" class="tabular" [(ngModel)]="newSchool.year" placeholder="Ano (ex.: 2026)" />
              <input type="text" [(ngModel)]="newSchool.gradeType" placeholder="Tipo/grau (creche, pré-escola, fundamental)" />
              <input type="text" [(ngModel)]="newSchool.series" placeholder="Série / turma" />
              <input type="text" [(ngModel)]="newSchool.establishmentName" placeholder="Estabelecimento de ensino" />
              <select [(ngModel)]="newSchool.institutionNature">
                <option value="Pública">Pública</option>
                <option value="Privada">Privada</option>
                <option value="Religiosa">Religiosa / filantrópica</option>
              </select>
              <input type="text" [(ngModel)]="newSchool.observations" placeholder="Observações pedagógicas" />
            </div>

            <div>
              <button type="button" class="btn btn-primary btn-sm" (click)="addSchoolRecord()">
                <app-icon name="plus" [size]="15" />
                <span>Registrar vida escolar</span>
              </button>
            </div>

            @if (educationRecords.length > 0) {
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Ano</th>
                      <th>Tipo / grau</th>
                      <th>Série</th>
                      <th>Estabelecimento</th>
                      <th>Natureza</th>
                      <th>Observações</th>
                      <th style="text-align: right;">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (ed of educationRecords; track ed.id) {
                      <tr>
                        <td class="tabular" style="font-weight: 600;">{{ ed.year }}</td>
                        <td>{{ ed.gradeType }}</td>
                        <td>{{ ed.series }}</td>
                        <td>{{ ed.establishmentName }}</td>
                        <td>{{ ed.institutionNature }}</td>
                        <td>{{ ed.observations }}</td>
                        <td style="text-align: right;">
                          <button
                            type="button"
                            class="btn btn-icon"
                            style="color: var(--semantic-critical);"
                            (click)="removeSchoolRecord(ed.id)"
                            aria-label="Remover registro escolar">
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

        <details class="info-disclosure">
          <summary>Os direitos da criança e dos pais (p. 10 a 13 · ECA Lei nº 8.069/1990)</summary>
          <div class="disclosure-body">
            <div class="grid-2">
              <div class="prose">
                <h3 class="sub-heading">Direitos dos pais e responsáveis (p. 10–11)</h3>
                <ul>
                  <li>Atendimento pré-natal, parto humanizado e acompanhante de livre escolha no pré-parto, parto e pós-parto (Lei nº 11.108/2005).</li>
                  <li>Licença-maternidade de 120 dias (ou até 180 dias na Empresa Cidadã / serviço público) e estabilidade desde a gravidez até 5 meses após o parto.</li>
                  <li>Dois descansos diários de 30 minutos para amamentação até os 6 meses de idade.</li>
                  <li>Licença-paternidade de 5 dias corridos (ou 20 dias na Empresa Cidadã) e até 2 dias para acompanhar consultas na gestação.</li>
                  <li>Permanência em tempo integral ao lado da criança em caso de internação hospitalar (ECA, art. 12).</li>
                </ul>
              </div>
              <div class="prose">
                <h3 class="sub-heading">Direitos fundamentais da criança (p. 11–13)</h3>
                <ul>
                  <li><strong>Registro Civil de Nascimento (RCN) gratuito:</strong> primeiro documento de cidadania (Lei nº 9.534/1997).</li>
                  <li>Ser chamada pelo nome desde o nascimento, receber atenção integral pelo SUS, vacinação gratuita e ser amamentada.</li>
                  <li>Acesso gratuito à creche (0 a 3 anos) e pré-escola (4 a 5 anos) próximo à residência.</li>
                  <li>Brincar, aprender, conviver em família e viver livre de negligência, discriminação ou violência.</li>
                  <li>Benefício de Prestação Continuada (BPC/LOAS) para crianças com deficiência em famílias com renda per capita inferior a 1/4 do salário mínimo.</li>
                </ul>
              </div>
            </div>
          </div>
        </details>
      }

      <!-- ABA 2: PRÉ-NATAL, PARTO, NASCIMENTO E TRIAGENS NEONATAIS -->
      @if (subTab() === 'prenatal') {
        <details class="section-accordion" open>
          <summary>Gravidez, pré-natal, parto, nascimento e alta (p. 69)</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <div class="field">
                <label class="field-label">Gravidez planejada?</label>
                <select [(ngModel)]="prenatalAndBirth.plannedPregnancy">
                  <option [ngValue]="true">Sim</option>
                  <option [ngValue]="false">Não</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Consultas de pré-natal</label>
                <input type="number" class="tabular" [(ngModel)]="prenatalAndBirth.prenatalConsultationsCount" />
              </div>
              <div class="field">
                <label class="field-label">Início do pré-natal</label>
                <select [(ngModel)]="prenatalAndBirth.startedTrimester">
                  <option value="1º">1º trimestre</option>
                  <option value="2º">2º trimestre</option>
                  <option value="3º">3º trimestre</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Tipo de gravidez</label>
                <select [(ngModel)]="prenatalAndBirth.pregnancyType">
                  <option value="Única">Única</option>
                  <option value="Múltipla">Múltipla</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Gravidez de risco (motivo)</label>
                <input type="text" [(ngModel)]="prenatalAndBirth.highRiskReason" placeholder="Em branco se habitual" />
              </div>
              <div class="field">
                <span class="field-label">Vacinas na gestação</span>
                <div class="row" style="margin-top: 0.35rem;">
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.vaccineDtpa" /> dTpa</label>
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.vaccineInfluenza" /> Influenza</label>
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.vaccineHepatitisB" /> Hepatite B</label>
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.vaccineCovid19" /> Covid-19</label>
                </div>
              </div>
            </div>

            <div>
              <h3 class="sub-heading">Sorologias no pré-natal (NR: não realizado · N: normal · ALT: alterado)</h3>
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Agravo / CID-10</th>
                      <th>1º trimestre</th>
                      <th>2º trimestre</th>
                      <th>3º trimestre</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (s of prenatalAndBirth.serologies; track s.cid10Code) {
                      <tr>
                        <td style="font-weight: 600;">{{ s.conditionName }}</td>
                        <td>
                          <select [(ngModel)]="s.trimester1"><option value="N">N (Normal)</option><option value="NR">NR (Não realizado)</option><option value="ALT">ALT (Alterado)</option></select>
                        </td>
                        <td>
                          <select [(ngModel)]="s.trimester2"><option value="N">N (Normal)</option><option value="NR">NR (Não realizado)</option><option value="ALT">ALT (Alterado)</option></select>
                        </td>
                        <td>
                          <select [(ngModel)]="s.trimester3"><option value="N">N (Normal)</option><option value="NR">NR (Não realizado)</option><option value="ALT">ALT (Alterado)</option></select>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <hr class="divider" style="margin: 0.25rem 0;" />

            <h3 class="sub-heading">Parto, nascimento e internação neonatal (p. 69)</h3>
            <div class="grid-3">
              <div class="field">
                <label class="field-label">Local do parto</label>
                <select [(ngModel)]="prenatalAndBirth.birthPlaceType">
                  <option value="Hospital">Hospital</option>
                  <option value="Centro de Parto Normal">Centro de Parto Normal</option>
                  <option value="Domicílio">Domicílio</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Maternidade / CPN</label>
                <input type="text" [(ngModel)]="prenatalAndBirth.maternityName" />
              </div>
              <div class="field">
                <label class="field-label">Tipo de parto</label>
                <select [(ngModel)]="prenatalAndBirth.deliveryType">
                  <option value="Vaginal">Vaginal</option>
                  <option value="Cesárea">Cesárea</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Hora do nascimento</label>
                <input type="text" class="tabular" [(ngModel)]="prenatalAndBirth.birthTime" placeholder="08:30" />
              </div>
              <div class="field">
                <label class="field-label">Apgar 1º min / 5º min</label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="number" class="tabular" min="0" max="10" [(ngModel)]="prenatalAndBirth.apgar1Min" placeholder="1º min" />
                  <input type="number" class="tabular" min="0" max="10" [(ngModel)]="prenatalAndBirth.apgar5Min" placeholder="5º min" />
                </div>
              </div>
              <div class="field">
                <label class="field-label">Adequação peso/IG</label>
                <select [(ngModel)]="prenatalAndBirth.weightForGestationalAge">
                  <option value="AIG">AIG (Adequado para IG)</option>
                  <option value="PIG">PIG (Pequeno para IG)</option>
                  <option value="GIG">GIG (Grande para IG)</option>
                </select>
              </div>
              <div class="field">
                <span class="field-label">Boas práticas ao nascer</span>
                <div class="stack-sm" style="margin-top: 0.25rem;">
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.skinToSkinContact" /> Contato pele a pele imediato</label>
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.breastfedFirstHour" /> Mamou na 1ª hora de vida</label>
                  <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="prenatalAndBirth.timelyCordClamping" /> Clampeamento oportuno do cordão</label>
                </div>
              </div>
              <div class="field">
                <label class="field-label">Sangue mãe / Coombs indireto</label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="text" [(ngModel)]="prenatalAndBirth.motherBloodType" placeholder="Mãe" />
                  <input type="text" [(ngModel)]="prenatalAndBirth.indirectCoombs" placeholder="CI" />
                </div>
              </div>
              <div class="field">
                <label class="field-label">Sangue bebê / Coombs direto</label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="text" [(ngModel)]="prenatalAndBirth.babyBloodType" placeholder="Bebê" />
                  <input type="text" [(ngModel)]="prenatalAndBirth.directCoombs" placeholder="CD" />
                </div>
              </div>
              <div class="field">
                <label class="field-label">Unidade de internação / alta</label>
                <select [(ngModel)]="prenatalAndBirth.hospitalizationUnit">
                  <option value="ALCON">ALCON (Alojamento conjunto)</option>
                  <option value="Utin">UTIN (UTI neonatal)</option>
                  <option value="Ucinco">UCINCo (Cuidado intermediário)</option>
                  <option value="Ucinca">UCINCa (Cuidado canguru)</option>
                </select>
              </div>
              <div class="field">
                <label class="field-label">Peso (g) / comprimento (cm) na alta</label>
                <div class="row" style="flex-wrap: nowrap;">
                  <input type="number" class="tabular" [(ngModel)]="prenatalAndBirth.dischargeWeightGrams" placeholder="Peso (g)" />
                  <input type="number" class="tabular" step="0.1" [(ngModel)]="prenatalAndBirth.dischargeLengthCm" placeholder="Comp. (cm)" />
                </div>
              </div>
              <div class="field">
                <label class="field-label">Alimentação na alta</label>
                <select [(ngModel)]="prenatalAndBirth.dischargeFeeding">
                  <option value="Aleitamento materno exclusivo">Aleitamento materno exclusivo</option>
                  <option value="Aleitamento materno e leite artificial">Aleitamento materno + leite artificial</option>
                  <option value="Leite artificial">Leite artificial</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label class="field-label">Relatório de alta (diagnósticos, tratamentos e recomendações)</label>
              <input type="text" [(ngModel)]="prenatalAndBirth.dischargeReport" />
            </div>

            <div>
              <button type="button" class="btn btn-primary" (click)="savePrenatalAndScreenings()">
                Salvar pré-natal, parto e alta (p. 69)
              </button>
            </div>
          </div>
        </details>

        <details class="section-accordion">
          <summary>Triagens neonatais: olhinho, coraçãozinho, orelhinha e pezinho (p. 70 e 71)</summary>
          <div class="accordion-body stack">
            <div class="grid-2">
              <div class="surface-subtle stack-sm">
                <h3 class="sub-heading">Teste do reflexo vermelho (olhinho)</h3>
                <div class="grid-2">
                  <div class="field">
                    <label class="field-label">Olho direito (OD)</label>
                    <select [(ngModel)]="neonatalScreenings.redReflexRightEye">
                      <option value="Normal">Normal</option>
                      <option value="Alterado">Alterado</option>
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label">Olho esquerdo (OE)</label>
                    <select [(ngModel)]="neonatalScreenings.redReflexLeftEye">
                      <option value="Normal">Normal</option>
                      <option value="Alterado">Alterado</option>
                    </select>
                  </div>
                </div>
                <input type="text" [(ngModel)]="neonatalScreenings.redReflexObservations" placeholder="Observações / encaminhamento oftalmológico" />
              </div>

              <div class="surface-subtle stack-sm">
                <h3 class="sub-heading">Teste do coraçãozinho (oximetria após 24h)</h3>
                <div class="field">
                  <label class="field-label">Resultado (normal: SpO2 ≥ 95% e diferença &lt; 3%)</label>
                  <select [(ngModel)]="neonatalScreenings.pulseOximetryResult">
                    <option value="Normal">Normal (≥ 95% e diferença &lt; 3%)</option>
                    <option value="Alterado">Alterado (&lt; 95% ou diferença ≥ 3% · ecocardiograma)</option>
                  </select>
                </div>
                <input type="text" [(ngModel)]="neonatalScreenings.pulseOximetryObservations" placeholder="Saturação aferida MSD / MI e conduta" />
              </div>

              <div class="surface-subtle stack-sm">
                <h3 class="sub-heading">Teste da orelhinha (triagem auditiva neonatal)</h3>
                <div class="grid-3">
                  <div class="field">
                    <label class="field-label">Método</label>
                    <select [(ngModel)]="neonatalScreenings.hearingMethod">
                      <option value="EOA">EOA</option>
                      <option value="PEATE">PEATE-A</option>
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label">Orelha direita</label>
                    <select [(ngModel)]="neonatalScreenings.hearingRightEar"><option value="Normal">Normal</option><option value="Alterado">Alterado</option></select>
                  </div>
                  <div class="field">
                    <label class="field-label">Orelha esquerda</label>
                    <select [(ngModel)]="neonatalScreenings.hearingLeftEar"><option value="Normal">Normal</option><option value="Alterado">Alterado</option></select>
                  </div>
                </div>
                <input type="text" [(ngModel)]="neonatalScreenings.hearingConduct" placeholder="Conduta / reteste" />
              </div>

              <div class="surface-subtle stack-sm">
                <h3 class="sub-heading">Teste do pezinho (3º ao 5º dia)</h3>
                <div class="grid-2">
                  <div class="field">
                    <label class="field-label">Resultado da triagem</label>
                    <input type="text" [(ngModel)]="neonatalScreenings.heelPrickResult" />
                  </div>
                  <div class="field">
                    <label class="field-label">Unidade de acompanhamento</label>
                    <select [(ngModel)]="neonatalScreenings.heelPrickReferral">
                      <option value="AB">AB (Atenção Básica / UBS)</option>
                      <option value="CER">CER (Reabilitação)</option>
                      <option value="SSA">SSA (Saúde Auditiva)</option>
                      <option value="SSE">SSE (Serviço Especializado)</option>
                    </select>
                  </div>
                </div>
                <input type="text" [(ngModel)]="neonatalScreenings.heelPrickObservations" placeholder="Fenilcetonúria, hipotireoidismo, falciforme, fibrose cística, HAC, biotinidase" />
              </div>
            </div>

            <div>
              <button type="button" class="btn btn-primary" (click)="savePrenatalAndScreenings()">
                Salvar triagens neonatais (p. 70 e 71)
              </button>
            </div>
          </div>
        </details>
      }

      <!-- ABA 3: 10 CONSULTAS RECOMENDADAS, AGENDA E ANOTAÇÕES GERAIS -->
      @if (subTab() === 'consultas') {
        <details class="section-accordion" open>
          <summary>As 10 consultas recomendadas pelo Ministério da Saúde (p. 70 a 76)</summary>
          <div class="accordion-body stack">
            <div class="choice-grid">
              @for (c of consultations; track c.code) {
                <button
                  type="button"
                  class="choice-btn"
                  [class.selected]="selectedConsultationCode() === c.code"
                  (click)="selectConsultation(c.code)">
                  @if (c.completed) {
                    <app-icon name="check-circle" [size]="14" />
                  }
                  <span>{{ c.recommendedAgeLabel }} ({{ c.pageReference }})</span>
                </button>
              }
            </div>

            @if (activeConsultation(); as cons) {
              <div class="surface-subtle stack">
                <div class="row-between">
                  <div>
                    <h3 class="text-heading">{{ cons.title }}</h3>
                    <p class="text-sm text-muted">Referência: {{ cons.pageReference }}</p>
                  </div>
                  <label class="check-option">
                    <input type="checkbox" [(ngModel)]="cons.completed" />
                    <span>Consulta realizada</span>
                  </label>
                </div>

                <div class="grid-3">
                  <div class="field">
                    <label class="field-label">Peso (g)</label>
                    <input type="number" class="tabular" [(ngModel)]="cons.weightGrams" placeholder="Ex.: 6500" />
                  </div>
                  <div class="field">
                    <label class="field-label">Comprimento / estatura (cm)</label>
                    <input type="number" class="tabular" step="0.1" [(ngModel)]="cons.lengthOrHeightCm" placeholder="Ex.: 63.5" />
                  </div>
                  <div class="field">
                    <label class="field-label">Perímetro cefálico (cm)</label>
                    <input type="number" class="tabular" step="0.1" [(ngModel)]="cons.headCircumferenceCm" placeholder="Ex.: 41.2" />
                  </div>
                  <div class="field">
                    <label class="field-label">Alimentação da criança</label>
                    <select [(ngModel)]="cons.feedingType">
                      <option value="Aleitamento materno exclusivo">Aleitamento materno exclusivo</option>
                      <option value="Aleitamento materno complementado">Aleitamento materno complementado</option>
                      <option value="Substituto do leite materno">Substituto do leite materno</option>
                      <option value="Alimentação saudável da família">Alimentação saudável da família</option>
                      <option value="Consome alimentos ultraprocessados">Consome alimentos ultraprocessados</option>
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label">Vigilância do desenvolvimento</label>
                    <select [(ngModel)]="cons.developmentEvaluation">
                      <option value="DESENVOLVIMENTO ADEQUADO">Desenvolvimento adequado</option>
                      <option value="ALERTA PARA O DESENVOLVIMENTO">Alerta para o desenvolvimento</option>
                      <option value="PROVÁVEL ATRASO NO DESENVOLVIMENTO">Provável atraso no desenvolvimento</option>
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label">Pressão arterial / exame ocular</label>
                    <input type="text" [(ngModel)]="cons.ocularExam" />
                  </div>
                </div>

                <div>
                  <h4 class="sub-heading">Sinais de alerta investigados</h4>
                  <div class="grid-2" style="gap: 0.5rem;">
                    @for (al of cons.alertSigns; track al.label) {
                      <label class="check-option text-sm">
                        <input type="checkbox" [(ngModel)]="al.present" />
                        <span>{{ al.label }}</span>
                      </label>
                    }
                  </div>
                </div>

                <div>
                  <h4 class="sub-heading">Verificações e cuidados especiais</h4>
                  <div class="row" style="gap: 0.75rem 1.25rem;">
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.vaccinesChecked" /> Vacinas em dia</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.ironSupplementationChecked" /> Suplementação de ferro</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.micronutrientsChecked" /> NutriSUS / micronutrientes</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.vitaminAChecked" /> Megadose de vitamina A</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.dentalChecked" /> Saúde bucal / dentista</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.accidentPreventionChecked" /> Prevenção de acidentes</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.violenceSignsChecked" /> Sinais de violência / negligência</label>
                    <label class="check-option text-sm"><input type="checkbox" [(ngModel)]="cons.screenTimeChecked" /> Orientação sobre telas</label>
                  </div>
                </div>

                <div class="grid-2">
                  <div class="field">
                    <label class="field-label">Laços de afeto e observações</label>
                    <input type="text" [(ngModel)]="cons.affectionBondsNotes" placeholder="Interação familiar, estímulos e observações" />
                  </div>
                  <div class="field">
                    <label class="field-label">Profissional / assinatura / UBS</label>
                    <input type="text" [(ngModel)]="cons.professionalAndUnit" placeholder="Nome do profissional e unidade" />
                  </div>
                </div>

                <div>
                  <button type="button" class="btn btn-primary" (click)="saveActiveConsultation(cons)">
                    Salvar {{ cons.title }}
                  </button>
                </div>
              </div>
            }
          </div>
        </details>

        <details class="section-accordion">
          <summary>Agenda de consultas, atividades coletivas e visitas domiciliares (p. 108) · {{ appointmentsAgenda.length }}</summary>
          <div class="accordion-body stack">
            <div class="grid-3">
              <select [(ngModel)]="newAgenda.entryType">
                <option value="Consulta Individual">Consulta individual</option>
                <option value="Atividade em Grupo">Atividade coletiva / em grupo</option>
                <option value="Visita Domiciliar">Visita domiciliar (ACS / equipe)</option>
              </select>
              <input type="date" [(ngModel)]="newAgenda.date" />
              <input type="text" class="tabular" [(ngModel)]="newAgenda.timeOrSlot" placeholder="Horário (ex.: 09:30)" />
              <input type="text" [(ngModel)]="newAgenda.professionalOrUnit" placeholder="Profissional / UBS" />
              <input type="text" [(ngModel)]="newAgenda.notes" placeholder="Motivo / observação" />
              <button type="button" class="btn btn-primary" (click)="addAgendaEntry()">
                <app-icon name="plus" [size]="15" />
                <span>Agendar</span>
              </button>
            </div>

            @if (appointmentsAgenda.length > 0) {
              <div class="clean-list">
                @for (ag of appointmentsAgenda; track ag.id) {
                  <div class="clean-list-item row-between">
                    <div>
                      <div class="tabular" style="font-weight: 600;">
                        {{ ag.date | date:'dd/MM/yyyy' }} às {{ ag.timeOrSlot }} · {{ ag.entryType }}
                      </div>
                      <div class="text-sm text-secondary">{{ ag.professionalOrUnit }} · {{ ag.notes }}</div>
                    </div>
                    <div class="row">
                      <select [(ngModel)]="ag.status" (change)="saveNotesAndAgenda()" style="width: auto; min-height: 34px; font-size: var(--text-sm);">
                        <option value="Agendado">Agendado</option>
                        <option value="Realizado">Realizado</option>
                        <option value="Remarcado">Remarcado</option>
                      </select>
                      <button
                        type="button"
                        class="btn btn-icon"
                        style="color: var(--semantic-critical);"
                        (click)="removeAgendaEntry(ag.id)"
                        aria-label="Remover agendamento">
                        <app-icon name="trash" [size]="15" />
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </details>

        <details class="section-accordion">
          <summary>Anotações gerais da Caderneta (p. 107) · {{ generalNotes.length }}</summary>
          <div class="accordion-body stack">
            <div class="row">
              <input type="text" [(ngModel)]="newGeneralNoteText" placeholder="Registrar anotação clínica, intercorrência ou orientação" style="flex: 2; min-width: 220px;" />
              <input type="text" [(ngModel)]="newGeneralNoteAuthor" placeholder="Autor (mãe, pai, pediatra)" style="flex: 1; min-width: 160px;" />
              <button type="button" class="btn btn-primary btn-sm" (click)="addGeneralNote()">Salvar anotação</button>
            </div>
            @if (generalNotes.length > 0) {
              <div class="clean-list">
                @for (gn of generalNotes; track gn.id) {
                  <div class="clean-list-item row-between">
                    <span class="text-sm">
                      <strong class="tabular">{{ gn.date | date:'dd/MM/yyyy' }} ({{ gn.author }}):</strong> {{ gn.note }}
                    </span>
                    <button
                      type="button"
                      class="btn btn-icon"
                      style="color: var(--semantic-critical);"
                      (click)="removeGeneralNote(gn.id)"
                      aria-label="Remover anotação">
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        </details>
      }

      <!-- ABA 4: ODONTOGRAMA E SUPLEMENTAÇÃO -->
      @if (subTab() === 'odonto_supl') {
        <details class="section-accordion" open>
          <summary>Odontograma da 1ª dentição e consultas odontológicas (p. 101 e 102)</summary>
          <div class="accordion-body stack">
            <p class="text-sm text-secondary">
              Toque em cada dente para alternar entre <strong>Normal</strong>, <strong>Erupcionado</strong> e <strong>Cariado (X)</strong>.
            </p>

            <div class="grid-2" style="align-items: start;">
              <div class="stack">
                <div>
                  <h3 class="sub-heading">Arcada superior (10 dentes decíduos)</h3>
                  <div class="odontogram-grid">
                    @for (t of getTeethByArch('Superior'); track t.code) {
                      <button
                        type="button"
                        class="tooth-btn"
                        [class.erupted]="t.status === 'Erupcionado'"
                        [class.decayed]="t.status === 'Cariado (X)'"
                        (click)="cycleToothStatus(t)">
                        <strong class="tabular">{{ t.code }}</strong>
                        <span>{{ t.name }}</span>
                        <span style="font-weight: 600;">
                          {{ t.status === 'Cariado (X)' ? 'Cariado' : t.status === 'Erupcionado' ? 'Nascido' : 'Normal' }}
                        </span>
                      </button>
                    }
                  </div>
                </div>

                <div>
                  <h3 class="sub-heading">Arcada inferior (10 dentes decíduos)</h3>
                  <div class="odontogram-grid">
                    @for (t of getTeethByArch('Inferior'); track t.code) {
                      <button
                        type="button"
                        class="tooth-btn"
                        [class.erupted]="t.status === 'Erupcionado'"
                        [class.decayed]="t.status === 'Cariado (X)'"
                        (click)="cycleToothStatus(t)">
                        <strong class="tabular">{{ t.code }}</strong>
                        <span>{{ t.name }}</span>
                        <span style="font-weight: 600;">
                          {{ t.status === 'Cariado (X)' ? 'Cariado' : t.status === 'Erupcionado' ? 'Nascido' : 'Normal' }}
                        </span>
                      </button>
                    }
                  </div>
                </div>
              </div>

              <div>
                <h3 class="sub-heading">Cronologia de erupção por grupo dentário (p. 101)</h3>
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Grupo dentário</th>
                        <th>Faixa esperada</th>
                        <th>Mês</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (eg of dental.eruptionGroups; track eg.code) {
                        <tr>
                          <td style="font-weight: 600;">{{ eg.groupName }}</td>
                          <td class="text-sm text-secondary tabular">{{ eg.expectedMonthsRange }}</td>
                          <td>
                            <input type="number" class="tabular" min="0" max="48" [(ngModel)]="eg.eruptionMonth" placeholder="Mês" style="width: 78px; min-height: 34px;" />
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <hr class="divider" style="margin: 0.25rem 0;" />

            <div class="stack-sm">
              <h3 class="sub-heading">Registro das consultas odontológicas (p. 102)</h3>
              <div class="grid-3">
                <input type="date" [(ngModel)]="newDentalConsultation.date" />
                <input type="text" [(ngModel)]="newDentalConsultation.tooth" placeholder="Dente(s) avaliado(s)" />
                <input type="text" [(ngModel)]="newDentalConsultation.proceduresAndOrientations" placeholder="Procedimentos / orientações" />
                <input type="date" [(ngModel)]="newDentalConsultation.returnDate" />
                <input type="text" [(ngModel)]="newDentalConsultation.signatureAndHealthUnit" placeholder="Cirurgião-dentista e UBS" />
                <button type="button" class="btn btn-primary" (click)="addDentalConsultation()">
                  <app-icon name="plus" [size]="15" />
                  <span>Registrar consulta</span>
                </button>
              </div>

              @if (dental.consultations.length > 0) {
                <div class="table-wrap" style="margin-top: 0.5rem;">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Dente</th>
                        <th>Procedimentos / orientações</th>
                        <th>Profissional e UBS</th>
                        <th style="text-align: right;">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (dc of dental.consultations; track dc.id) {
                        <tr>
                          <td class="tabular">{{ dc.date | date:'dd/MM/yyyy' }}</td>
                          <td style="font-weight: 600;">{{ dc.tooth }}</td>
                          <td>{{ dc.proceduresAndOrientations }}</td>
                          <td>{{ dc.signatureAndHealthUnit }}</td>
                          <td style="text-align: right;">
                            <button
                              type="button"
                              class="btn btn-icon"
                              style="color: var(--semantic-critical);"
                              (click)="removeDentalConsultation(dc.id)"
                              aria-label="Remover consulta odontológica">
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

            <div>
              <button type="button" class="btn btn-primary" (click)="saveDental()">
                Salvar odontograma e consultas (p. 101 e 102)
              </button>
            </div>
          </div>
        </details>

        <details class="section-accordion">
          <summary>Suplementação de vitamina A, ferro e micronutrientes (p. 103)</summary>
          <div class="accordion-body stack">
            <div>
              <h3 class="sub-heading">Megadose de vitamina A (6 meses a 4 anos e 11 meses)</h3>
              <div class="grid-3">
                @for (va of supplementation.vitaminADoses; track va.slotNumber) {
                  <div class="surface-subtle stack-sm">
                    <strong class="text-sm">{{ va.agePeriodLabel }}</strong>
                    <input type="date" [(ngModel)]="va.appliedDate" />
                    <input type="text" [(ngModel)]="va.healthUnitAndSignature" placeholder="Unidade / assinatura" />
                  </div>
                }
              </div>
            </div>

            <div class="stack-sm">
              <h3 class="sub-heading">Suplementação de ferro ou NutriSUS</h3>
              <div class="grid-3">
                <input type="date" [(ngModel)]="newIron.deliveryDate" />
                <input type="text" [(ngModel)]="newIron.childAge" placeholder="Idade (ex.: 6 meses)" />
                <input type="text" [(ngModel)]="newIron.supplementDistributed" placeholder="Sulfato ferroso / NutriSUS" />
                <input type="text" [(ngModel)]="newIron.quantityDistributed" placeholder="Quantidade (ex.: 1 frasco 30 mL)" />
                <input type="text" [(ngModel)]="newIron.signature" placeholder="Assinatura / unidade" />
                <button type="button" class="btn btn-primary" (click)="addIronSupply()">
                  <app-icon name="plus" [size]="15" />
                  <span>Registrar entrega</span>
                </button>
              </div>

              @if (supplementation.ironAndMicronutrients.length > 0) {
                <div class="table-wrap" style="margin-top: 0.5rem;">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Idade</th>
                        <th>Suplemento</th>
                        <th>Quantidade</th>
                        <th>Assinatura</th>
                        <th style="text-align: right;">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (ir of supplementation.ironAndMicronutrients; track ir.id) {
                        <tr>
                          <td class="tabular">{{ ir.deliveryDate | date:'dd/MM/yyyy' }}</td>
                          <td>{{ ir.childAge }}</td>
                          <td style="font-weight: 600;">{{ ir.supplementDistributed }}</td>
                          <td>{{ ir.quantityDistributed }}</td>
                          <td>{{ ir.signature }}</td>
                          <td style="text-align: right;">
                            <button
                              type="button"
                              class="btn btn-icon"
                              style="color: var(--semantic-critical);"
                              (click)="removeIronSupply(ir.id)"
                              aria-label="Remover entrega de suplemento">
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

            <div>
              <button type="button" class="btn btn-primary" (click)="saveSupplementation()">
                Salvar suplementação (p. 103)
              </button>
            </div>
          </div>
        </details>
      }

      <!-- ABA 5: GUIAS ILUSTRADOS OFICIAIS -->
      @if (subTab() === 'guias') {
        <section class="surface stack">
          <div>
            <h2 class="section-title">Guias ilustrados da Parte I (p. 14 a 66)</h2>
            <p class="section-subtitle">Referências visuais oficiais da Caderneta da Criança para consulta rápida</p>
          </div>

          <div class="grid-2">
            <article class="surface-subtle stack-sm">
              <h3 class="sub-heading">Escala oficial de cores das fezes (p. 18)</h3>
              <p class="text-body text-secondary prose">
                As cores <strong>1 a 5</strong> são normais. As cores <strong>6, 7 e 8 (esbranquiçadas, acinzentadas ou amarelo-claras)</strong> são suspeitas de doenças hepáticas graves e exigem avaliação médica imediata.
              </p>
              <img src="imagens/p020_pag018_escala_cores_fezes.jpg" alt="Escala Oficial de Cores das Fezes da Caderneta da Criança p. 18" class="guide-img" loading="lazy" />
            </article>

            <article class="surface-subtle stack-sm">
              <h3 class="sub-heading">Cuidados com o bebê pré-termo e Método Canguru (p. 19 a 21)</h3>
              <p class="text-body text-secondary prose">
                Toda criança nascida com menos de 37 semanas é pré-termo. O contato pele a pele na Posição Canguru aquece o bebê, fortalece o vínculo afetivo e estimula a amamentação. Avaliada pela <strong>Idade Corrigida</strong> até os 2 anos.
              </p>
            </article>

            <article class="surface-subtle stack-sm">
              <h3 class="sub-heading">Prevenção da desidratação e soro caseiro (p. 22)</h3>
              <p class="text-body text-secondary prose">
                Em caso de diarreia, mantenha o leite materno e ofereça Soro de Reidratação Oral (SRO) da UBS após cada evacuação líquida. Soro caseiro: 1 litro de água filtrada/fervida fria + 1 colher de café rasa de sal + 1 colher de sopa cheia de açúcar.
              </p>
              <img src="imagens/p024_pag022_soro_caseiro.jpg" alt="Preparo do Soro Caseiro p. 22" class="guide-img" loading="lazy" />
            </article>

            <article class="surface-subtle stack-sm">
              <h3 class="sub-heading">Sono seguro e prevenção de acidentes (p. 17 e 60 a 65)</h3>
              <p class="text-body text-secondary prose">
                Coloque sempre o bebê para dormir de <strong>barriga para cima</strong> em colchão firme, sem travesseiros, protetores de berço ou brinquedos soltos. Intoxicação: <strong>CIATox 0800-722-6001</strong> ou <strong>SAMU 192</strong>.
              </p>
              <img src="imagens/p063_pag061_berco_seguro.jpg" alt="Berço Seguro p. 61" class="guide-img" loading="lazy" />
            </article>
          </div>
        </section>
      }
    </div>
  `
})
export class CadernetaHubComponent implements OnInit {
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);
  private readonly loadingOverlay = inject(LoadingOverlayService);

  readonly subTab = signal<CadernetaSectionTab>('identificacao');
  readonly selectedConsultationCode = signal<string>('1_SEMANA');

  babyName = '';
  babyBirthDate = '';
  babyBloodType = 'O+';
  pediatricianName = '';
  pediatricianCrm = '';

  identification: ChildIdentification = {
    photoUrl: '',
    birthMunicipality: '',
    motherName: '',
    fatherName: '',
    guardianName: '',
    ethnicity: '',
    raceColor: 'Parda',
    address: '',
    referencePoint: '',
    phone: '',
    cep: '',
    neighborhood: '',
    city: '',
    state: '',
    ubsName: '',
    dseiPoloBase: '',
    cnsNumber: '',
    dnvNumber: '',
    birthCertificateNumber: '',
    cpf: ''
  };

  addressHistory: AddressChangeRecord[] = [];
  newAddress: Partial<AddressChangeRecord> = {};

  socialAssistance: SocialAssistanceRecord = {
    childNis: '',
    guardianNis: '',
    crasName: '',
    crasPhone: '',
    crasAddress: '',
    bolsaFamiliaEnrolled: false,
    bolsaFamiliaEntryYear: '',
    bolsaFamiliaExitYear: '',
    bpcEnrolled: false,
    bpcEntryYear: '',
    bpcExitYear: '',
    criancaFelizEnrolled: false,
    criancaFelizEntryYear: '',
    criancaFelizExitYear: '',
    otherPrograms: [],
    socialNotes: []
  };
  newSocialNoteText = '';
  newSocialNoteAuthor = '';

  educationRecords: SchoolLifeRecord[] = [];
  newSchool: Partial<SchoolLifeRecord> = { gradeType: 'Creche / Educação Infantil', institutionNature: 'Pública' };

  prenatalAndBirth: PrenatalBirthRecord = {
    plannedPregnancy: true,
    hadPrenatalCare: true,
    prenatalConsultationsCount: 8,
    startedTrimester: '1º',
    pregnancyType: 'Única',
    highRiskPregnancy: false,
    highRiskReason: '',
    serologies: [
      { cid10Code: 'A53', conditionName: 'Sífilis (CID-10 A53)', trimester1: 'N', trimester2: 'N', trimester3: 'N' },
      { cid10Code: 'B18', conditionName: 'Hepatite B/C (CID-10 B18)', trimester1: 'N', trimester2: 'N', trimester3: 'N' },
      { cid10Code: 'B58', conditionName: 'Toxoplasmose (CID-10 B58)', trimester1: 'N', trimester2: 'N', trimester3: 'N' },
      { cid10Code: 'Zika', conditionName: 'Vírus Zika', trimester1: 'N', trimester2: 'N', trimester3: 'N' }
    ],
    vaccineDtpa: true,
    vaccineInfluenza: true,
    vaccineHepatitisB: true,
    vaccineCovid19: true,
    birthPlaceType: 'Hospital',
    birthPlaceOther: '',
    maternityName: '',
    deliveryType: 'Vaginal',
    cesareanReason: '',
    companionsAtBirth: '',
    birthTime: '08:30',
    skinToSkinContact: true,
    breastfedFirstHour: true,
    apgar1Min: 9,
    apgar5Min: 10,
    timelyCordClamping: true,
    igMethod: 'USG',
    birthWeightGrams: 3200,
    birthLengthCm: 49,
    birthHeadCircumferenceCm: 34.5,
    weightForGestationalAge: 'AIG',
    neonatalResuscitation: false,
    assistedBy: 'Pediatra',
    motherBloodType: 'O+',
    indirectCoombs: 'Negativo',
    babyBloodType: 'O+',
    directCoombs: 'Negativo',
    ophthalmicProphylaxis: true,
    ophthalmicReason: '',
    hemorrhagicProphylaxisVitK: true,
    vitKReason: '',
    wasHospitalized: false,
    hospitalizationUnit: 'ALCON',
    hospitalizationDays: 2,
    hospitalizationReason: 'Alojamento conjunto habitual',
    dischargeReport: '',
    dischargeWeightGrams: 3150,
    dischargeLengthCm: 49,
    dischargeFeeding: 'Aleitamento materno exclusivo'
  };

  neonatalScreenings: NeonatalScreeningRecord = {
    redReflexPerformed: true,
    redReflexRightEye: 'Normal',
    redReflexLeftEye: 'Normal',
    redReflexObservations: '',
    pulseOximetryPerformed: true,
    pulseOximetryResult: 'Normal',
    pulseOximetryObservations: '',
    hearingScreeningPerformed: true,
    hearingMethod: 'EOA',
    hearingRightEar: 'Normal',
    hearingLeftEar: 'Normal',
    hearingConduct: 'Alta com orientação',
    heelPrickPerformed: true,
    heelPrickRetest: false,
    heelPrickResult: 'Normal para todas as condições triadas',
    heelPrickReferral: 'AB',
    heelPrickObservations: ''
  };

  consultations: RoutineConsultationRecord[] = [];
  dental: DentalRecord = { eruptionGroups: [], odontogramTeeth: [], consultations: [] };
  newDentalConsultation: Partial<DentalRecord['consultations'][0]> = { date: new Date().toISOString().slice(0, 10) };

  supplementation: SupplementationRecord = { vitaminADoses: [], ironAndMicronutrients: [] };
  newIron: Partial<SupplementationRecord['ironAndMicronutrients'][0]> = {
    deliveryDate: new Date().toISOString().slice(0, 10),
    supplementDistributed: 'Sulfato Ferroso',
    quantityDistributed: '1 frasco / 30 ml'
  };

  appointmentsAgenda: AgendaEntryRecord[] = [];
  newAgenda: Partial<AgendaEntryRecord> = {
    entryType: 'Consulta Individual',
    date: new Date().toISOString().slice(0, 10),
    timeOrSlot: '09:00',
    status: 'Agendado'
  };

  generalNotes: CadernetaNoteRecord[] = [];
  newGeneralNoteText = '';
  newGeneralNoteAuthor = 'Mãe/Pai';

  async ngOnInit(): Promise<void> {
    const babyId = this.babyStore.selectedBabyId();
    if (babyId && !this.babyStore.activeBaby().identification) {
      await this.loadingOverlay.runWithLoading(
        () => this.routineStore.refreshCaderneta(babyId),
        'Carregando dados da Caderneta da Criança...'
      );
    } else if (babyId) {
      void this.routineStore.refreshCaderneta(babyId);
    }
  }

  constructor() {
    effect(() => {
      const b = this.babyStore.activeBaby();
      if (!b || !b.id) return;
      this.babyName = b.name;
      this.babyBirthDate = (b.birthDate ?? '').slice(0, 10);
      this.babyBloodType = b.bloodType || 'O+';
      this.pediatricianName = b.pediatrician?.name || '';
      this.pediatricianCrm = b.pediatrician?.crm || '';

      if (b.identification) this.identification = structuredClone(b.identification);
      if (b.addressHistory) this.addressHistory = structuredClone(b.addressHistory);
      if (b.socialAssistance) this.socialAssistance = structuredClone(b.socialAssistance);
      if (b.educationRecords) this.educationRecords = structuredClone(b.educationRecords);
      if (b.prenatalAndBirth) this.prenatalAndBirth = structuredClone(b.prenatalAndBirth);
      if (b.neonatalScreenings) this.neonatalScreenings = structuredClone(b.neonatalScreenings);
      if (b.scheduledConsultations) this.consultations = structuredClone(b.scheduledConsultations);
      if (b.dental) this.dental = structuredClone(b.dental);
      if (b.supplementation) this.supplementation = structuredClone(b.supplementation);
      if (b.appointmentsAgenda) this.appointmentsAgenda = structuredClone(b.appointmentsAgenda);
      if (b.generalNotes) this.generalNotes = structuredClone(b.generalNotes);
    });
  }

  activeConsultation(): RoutineConsultationRecord | undefined {
    return this.consultations.find(c => c.code === this.selectedConsultationCode()) ?? this.consultations[0];
  }

  selectConsultation(code: string): void {
    this.selectedConsultationCode.set(code);
  }

  async saveIdentificationAndSocial(): Promise<void> {
    await this.routineStore.updateIdentificationAndSocial({
      name: this.babyName,
      birthDate: this.babyBirthDate ? new Date(this.babyBirthDate).toISOString() : undefined,
      bloodType: this.babyBloodType,
      pediatrician: {
        name: this.pediatricianName,
        crm: this.pediatricianCrm,
        emergencyPhone: this.babyStore.activeBaby().pediatrician?.emergencyPhone ?? ''
      },
      identification: this.identification,
      addressHistory: this.addressHistory,
      socialAssistance: this.socialAssistance,
      educationRecords: this.educationRecords
    });
  }

  async addAddressChange(): Promise<void> {
    if (!this.newAddress.address) return;
    this.addressHistory.push({
      id: Math.random().toString(36).slice(2, 10),
      recordedAt: new Date().toISOString(),
      address: this.newAddress.address ?? '',
      referencePoint: this.newAddress.referencePoint ?? '',
      phone: this.newAddress.phone ?? '',
      cep: this.newAddress.cep ?? '',
      neighborhood: this.newAddress.neighborhood ?? '',
      city: this.newAddress.city ?? '',
      state: this.newAddress.state ?? '',
      ubsName: this.newAddress.ubsName ?? ''
    });
    this.newAddress = {};
    await this.saveIdentificationAndSocial();
  }

  async removeAddressChange(id: string): Promise<void> {
    this.addressHistory = this.addressHistory.filter(a => a.id !== id);
    await this.saveIdentificationAndSocial();
  }

  async addSocialNote(): Promise<void> {
    if (!this.newSocialNoteText.trim()) return;
    this.socialAssistance.socialNotes.push({
      id: Math.random().toString(36).slice(2, 10),
      date: new Date().toISOString(),
      note: this.newSocialNoteText.trim(),
      professionalOrCras: this.newSocialNoteAuthor || 'CRAS'
    });
    this.newSocialNoteText = '';
    await this.saveIdentificationAndSocial();
  }

  async removeSocialNote(id: string): Promise<void> {
    this.socialAssistance.socialNotes = this.socialAssistance.socialNotes.filter(n => n.id !== id);
    await this.saveIdentificationAndSocial();
  }

  async addSchoolRecord(): Promise<void> {
    if (!this.newSchool.establishmentName) return;
    this.educationRecords.push({
      id: Math.random().toString(36).slice(2, 10),
      year: this.newSchool.year || new Date().getFullYear().toString(),
      gradeType: this.newSchool.gradeType || 'Educação Infantil',
      series: this.newSchool.series || '',
      establishmentName: this.newSchool.establishmentName || '',
      institutionNature: this.newSchool.institutionNature || 'Pública',
      observations: this.newSchool.observations || ''
    });
    this.newSchool = { gradeType: 'Creche / Educação Infantil', institutionNature: 'Pública' };
    await this.saveIdentificationAndSocial();
  }

  async removeSchoolRecord(id: string): Promise<void> {
    this.educationRecords = this.educationRecords.filter(e => e.id !== id);
    await this.saveIdentificationAndSocial();
  }

  async savePrenatalAndScreenings(): Promise<void> {
    await this.routineStore.updatePrenatalAndScreenings({
      prenatalAndBirth: this.prenatalAndBirth,
      neonatalScreenings: this.neonatalScreenings
    });
  }

  async saveActiveConsultation(cons: RoutineConsultationRecord): Promise<void> {
    await this.routineStore.updateConsultation(cons.code, cons);
  }

  getTeethByArch(arch: 'Superior' | 'Inferior') {
    return (this.dental.odontogramTeeth ?? []).filter(t => t.arch === arch);
  }

  cycleToothStatus(tooth: DentalRecord['odontogramTeeth'][0]): void {
    if (tooth.status === 'Normal') tooth.status = 'Erupcionado';
    else if (tooth.status === 'Erupcionado') tooth.status = 'Cariado (X)';
    else tooth.status = 'Normal';
  }

  async addDentalConsultation(): Promise<void> {
    if (!this.newDentalConsultation.proceduresAndOrientations) return;
    this.dental.consultations.push({
      id: Math.random().toString(36).slice(2, 10),
      date: this.newDentalConsultation.date ? new Date(this.newDentalConsultation.date).toISOString() : new Date().toISOString(),
      tooth: this.newDentalConsultation.tooth || 'Todos',
      proceduresAndOrientations: this.newDentalConsultation.proceduresAndOrientations,
      returnDate: this.newDentalConsultation.returnDate ? new Date(this.newDentalConsultation.returnDate).toISOString() : undefined,
      signatureAndHealthUnit: this.newDentalConsultation.signatureAndHealthUnit || ''
    });
    this.newDentalConsultation = { date: new Date().toISOString().slice(0, 10) };
    await this.saveDental();
  }

  async removeDentalConsultation(id: string): Promise<void> {
    this.dental.consultations = this.dental.consultations.filter(c => c.id !== id);
    await this.saveDental();
  }

  async saveDental(): Promise<void> {
    await this.routineStore.updateDental(this.dental);
  }

  async addIronSupply(): Promise<void> {
    if (!this.newIron.supplementDistributed) return;
    this.supplementation.ironAndMicronutrients.push({
      id: Math.random().toString(36).slice(2, 10),
      deliveryDate: this.newIron.deliveryDate ? new Date(this.newIron.deliveryDate).toISOString() : new Date().toISOString(),
      childAge: this.newIron.childAge || '',
      supplementDistributed: this.newIron.supplementDistributed || 'Sulfato Ferroso',
      quantityDistributed: this.newIron.quantityDistributed || '1 frasco',
      signature: this.newIron.signature || ''
    });
    await this.saveSupplementation();
  }

  async removeIronSupply(id: string): Promise<void> {
    this.supplementation.ironAndMicronutrients = this.supplementation.ironAndMicronutrients.filter(i => i.id !== id);
    await this.saveSupplementation();
  }

  async saveSupplementation(): Promise<void> {
    await this.routineStore.updateSupplementation(this.supplementation);
  }

  async addAgendaEntry(): Promise<void> {
    this.appointmentsAgenda.push({
      id: Math.random().toString(36).slice(2, 10),
      entryType: this.newAgenda.entryType || 'Consulta Individual',
      date: this.newAgenda.date ? new Date(this.newAgenda.date).toISOString() : new Date().toISOString(),
      timeOrSlot: this.newAgenda.timeOrSlot || '09:00',
      professionalOrUnit: this.newAgenda.professionalOrUnit || '',
      notes: this.newAgenda.notes || '',
      status: 'Agendado'
    });
    await this.saveNotesAndAgenda();
  }

  async removeAgendaEntry(id: string): Promise<void> {
    this.appointmentsAgenda = this.appointmentsAgenda.filter(a => a.id !== id);
    await this.saveNotesAndAgenda();
  }

  async addGeneralNote(): Promise<void> {
    if (!this.newGeneralNoteText.trim()) return;
    this.generalNotes.push({
      id: Math.random().toString(36).slice(2, 10),
      date: new Date().toISOString(),
      note: this.newGeneralNoteText.trim(),
      author: this.newGeneralNoteAuthor || 'Responsável'
    });
    this.newGeneralNoteText = '';
    await this.saveNotesAndAgenda();
  }

  async removeGeneralNote(id: string): Promise<void> {
    this.generalNotes = this.generalNotes.filter(n => n.id !== id);
    await this.saveNotesAndAgenda();
  }

  async saveNotesAndAgenda(): Promise<void> {
    await this.routineStore.updateNotesAndAgenda({
      generalNotes: this.generalNotes,
      appointmentsAgenda: this.appointmentsAgenda
    });
  }
}
