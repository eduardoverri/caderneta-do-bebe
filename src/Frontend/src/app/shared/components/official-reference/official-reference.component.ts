import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/** Referência oficial: Caderneta da Criança — Menina (Passaporte da Cidadania), 5ª edição — Ministério da Saúde, Brasília – DF, 2022. */
export const OFFICIAL_REFERENCE_TITLE =
  'Caderneta da Criança (5ª ed., Ministério da Saúde)';
export const OFFICIAL_REFERENCE_URL =
  'https://bvsms.saude.gov.br/bvs/publicacoes/caderneta_crianca_menina_5.ed.pdf';

@Component({
  selector: 'app-official-reference',
  standalone: true,
  imports: [IconComponent],
  template: `
    <p class="official-reference">
      <app-icon name="bookmark" [size]="14" />
      <span>Fonte:</span>
      <a [href]="url" target="_blank" rel="noopener noreferrer">{{ title }}</a>
      @if (page) {
        <span>· {{ page }}</span>
      }
    </p>
  `,
  styles: [`
    .official-reference {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.35rem;
      margin-top: 0.75rem;
      font-size: var(--text-sm);
      color: var(--text-muted);
      line-height: 1.4;
    }

    .official-reference a {
      color: var(--accent-primary);
      font-weight: 500;
      text-decoration: underline;
      text-underline-offset: 2px;
      text-decoration-color: var(--border-strong);
      transition: text-decoration-color 150ms var(--ease-out);
    }

    .official-reference a:hover {
      text-decoration-color: var(--accent-primary);
    }
  `]
})
export class OfficialReferenceComponent {
  readonly title = OFFICIAL_REFERENCE_TITLE;
  readonly url = OFFICIAL_REFERENCE_URL;

  /** Páginas/seções da Caderneta que fundamentam o texto (ex.: "p. 24 a 26"). */
  @Input() page = '';
}
