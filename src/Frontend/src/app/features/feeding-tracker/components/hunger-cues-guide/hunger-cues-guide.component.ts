import { Component } from '@angular/core';
import { OfficialReferenceComponent } from '../../../../shared/components/official-reference/official-reference.component';

@Component({
  selector: 'app-hunger-cues-guide',
  standalone: true,
  imports: [OfficialReferenceComponent],
  template: `
    <details class="section-accordion" data-topic="feeding">
      <summary>Guia oficial: 12 passos para uma alimentação adequada e saudável (p. 33–35)</summary>
      <div class="accordion-body stack">
        <div class="grid-3">
          <div class="stack-sm">
            <h3 class="text-body" style="font-weight: 700;">Passos 1 a 4 · Leite materno e in natura</h3>
            <ol class="text-body text-secondary" style="padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.4rem;">
              <li>Amamentar até os 2 anos ou mais, oferecendo somente leite materno até os 6 meses.</li>
              <li>Oferecer alimentos in natura ou minimamente processados, além do leite materno a partir dos 6 meses.</li>
              <li>Oferecer água própria para o consumo em vez de sucos, refrigerantes e outras bebidas açucaradas.</li>
              <li>Oferecer a comida amassada quando a criança começar a comer outros alimentos além do leite materno.</li>
            </ol>
          </div>

          <div class="stack-sm">
            <h3 class="text-body" style="font-weight: 700;">Passos 5 a 8 · Sem açúcar e ultraprocessados</h3>
            <ol start="5" class="text-body text-secondary" style="padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.4rem;">
              <li>Não oferecer açúcar nem preparações ou produtos que contenham açúcar à criança de até 2 anos.</li>
              <li>Não oferecer alimentos ultraprocessados (achocolatado, refrigerantes, sucos de caixa, salgadinhos, gelatina, balas, biscoitos, macarrão instantâneo e salsicha).</li>
              <li>Cozinhar a mesma comida para a criança e para a família.</li>
              <li>Zelar para que a hora da alimentação seja um momento de experiências positivas, aprendizado e afeto.</li>
            </ol>
          </div>

          <div class="stack-sm">
            <h3 class="text-body" style="font-weight: 700;">Passos 9 a 12 · Sinais de fome e proteção</h3>
            <ol start="9" class="text-body text-secondary" style="padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.4rem;">
              <li>Prestar atenção aos sinais de fome e de saciedade da criança e conversar com ela durante a refeição.</li>
              <li>Cuidar da higiene em todas as etapas da alimentação da criança e da família.</li>
              <li>Oferecer alimentação adequada e saudável também fora de casa.</li>
              <li>Proteger a criança da publicidade dos alimentos.</li>
            </ol>
          </div>
        </div>

        <div class="surface-subtle prose">
          <p class="text-body text-secondary">
            <strong>Na hora da refeição (p. 33):</strong> permita que a criança explore alimentos com as mãos enquanto incentiva o uso dos talheres. Ensine a lavar as mãos antes de comer, escovar os dentes após as refeições e evite televisão ou celular nesse momento.
          </p>
        </div>

        <app-official-reference page="p. 33–35" />
      </div>
    </details>
  `
})
export class HungerCuesGuideComponent {}
