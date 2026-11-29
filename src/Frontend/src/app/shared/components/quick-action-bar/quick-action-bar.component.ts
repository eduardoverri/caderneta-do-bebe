import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild, inject, signal } from '@angular/core';
import { RoutineStore } from '../../../core/state/routine.store';
import { IconComponent } from '../icon/icon.component';

export type QuickNavTarget =
  | 'dashboard'
  | 'sleep'
  | 'feeding'
  | 'solids'
  | 'diapers'
  | 'health'
  | 'growth'
  | 'milestones'
  | 'caderneta';

@Component({
  selector: 'app-quick-action-bar',
  standalone: true,
  imports: [IconComponent],
  styles: [`
    .sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: var(--space-4);
    }

    .sheet-title {
      font-size: var(--text-heading);
      font-weight: 700;
      color: var(--text-primary);
    }

    .sheet-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.55rem;
    }

    .sheet-action {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      width: 100%;
      padding: 0.85rem 1rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--topic-border, var(--border-hairline));
      background: var(--topic-bg, var(--bg-surface));
      color: var(--text-primary);
      text-align: left;
      cursor: pointer;
      transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out), transform 140ms var(--ease-out);
    }

    .sheet-action:hover {
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border-color: var(--topic-accent, var(--border-strong));
    }

    .sheet-action:active {
      transform: scale(0.985);
    }

    .sheet-action-lead {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .sheet-action-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      color: var(--topic-accent, var(--accent-primary));
      border: 1px solid var(--topic-border, transparent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .sheet-action-title {
      font-size: var(--text-body);
      font-weight: 600;
      color: var(--text-primary);
    }

    .sheet-action-sub {
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .sheet-secondary-links {
      margin-top: var(--space-4);
      padding-top: var(--space-3);
      border-top: 1px solid var(--border-hairline);
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
  `],
  template: `
    <button
      type="button"
      class="mobile-register-fab no-print"
      (click)="openQuickSheet()"
      aria-label="Registrar: abrir registro rápido de rotina"
      aria-haspopup="dialog"
      [attr.aria-expanded]="isOpen()">
      <app-icon name="plus" [size]="20" [strokeWidth]="2.3" />
      <span>Registrar</span>
    </button>

    <nav
      aria-label="Navegação inferior"
      class="pwa-bottom-dock no-print">
      <button
        type="button"
        class="dock-item"
        [class.active]="activeSection === 'dashboard'"
        [attr.aria-current]="activeSection === 'dashboard' ? 'page' : null"
        (click)="navigateTab.emit('dashboard')">
        <app-icon name="home" [size]="20" />
        <span>Hoje</span>
      </button>

      <button
        type="button"
        class="dock-item"
        [class.active]="isFeedingActive"
        [attr.aria-current]="isFeedingActive ? 'page' : null"
        (click)="navigateTab.emit('feeding')">
        <app-icon name="utensils" [size]="20" />
        <span>Alimentação</span>
      </button>

      <button
        type="button"
        class="dock-item"
        [class.active]="activeSection === 'health'"
        [attr.aria-current]="activeSection === 'health' ? 'page' : null"
        (click)="navigateTab.emit('health')">
        <app-icon name="heart-pulse" [size]="20" />
        <span>Saúde</span>
      </button>

      <button
        type="button"
        class="dock-item"
        [class.active]="activeSection === 'development'"
        [attr.aria-current]="activeSection === 'development' ? 'page' : null"
        (click)="navigateTab.emit('growth')">
        <app-icon name="trending-up" [size]="20" />
        <span>Crescimento</span>
      </button>

      <button
        type="button"
        class="dock-item"
        [class.active]="activeSection === 'caderneta'"
        [attr.aria-current]="activeSection === 'caderneta' ? 'page' : null"
        (click)="navigateTab.emit('caderneta')">
        <app-icon name="book" [size]="20" />
        <span>Caderneta</span>
      </button>
    </nav>

    <dialog
      #quickSheet
      class="sheet-dialog no-print"
      closedby="any"
      aria-labelledby="quick-sheet-title"
      (close)="isOpen.set(false)">
      <div class="sheet-header">
        <h2 id="quick-sheet-title" class="sheet-title">Registro rápido</h2>
        <button
          type="button"
          class="btn btn-icon"
          (click)="closeQuickSheet()"
          aria-label="Fechar folha de registro rápido">
          <app-icon name="x" [size]="18" />
        </button>
      </div>

      <div class="sheet-grid">
        <button type="button" class="sheet-action" data-topic="feeding" (click)="quickBreast1Tap()">
          <span class="sheet-action-lead">
            <span class="sheet-action-icon"><app-icon name="droplet" [size]="19" /></span>
            <span>
              <span class="sheet-action-title" style="display: block;">Mamada em livre demanda</span>
              <span class="sheet-action-sub" style="display: block;">
                Registrar 15 min · Próxima mama: {{ store.lastBreastSide() === 'Left' ? 'Direita' : 'Esquerda' }}
              </span>
            </span>
          </span>
          <app-icon name="chevron-right" [size]="16" />
        </button>

        <button type="button" class="sheet-action" data-topic="feeding" (click)="openDetailed('solids')">
          <span class="sheet-action-lead">
            <span class="sheet-action-icon"><app-icon name="utensils" [size]="19" /></span>
            <span>
              <span class="sheet-action-title" style="display: block;">Registrar refeição sólida</span>
              <span class="sheet-action-sub" style="display: block;">
                Montar prato com os 4 grupos alimentares
              </span>
            </span>
          </span>
          <app-icon name="chevron-right" [size]="16" />
        </button>

        <button type="button" class="sheet-action" data-topic="sleep" (click)="quickNap1Tap()">
          <span class="sheet-action-lead">
            <span class="sheet-action-icon"><app-icon name="moon" [size]="19" /></span>
            <span>
              <span class="sheet-action-title" style="display: block;">Soneca no berço</span>
              <span class="sheet-action-sub" style="display: block;">Registrar 60 min · Posição segura</span>
            </span>
          </span>
          <app-icon name="chevron-right" [size]="16" />
        </button>

        <button type="button" class="sheet-action" data-topic="diaper" (click)="quickDiaper1Tap()">
          <span class="sheet-action-lead">
            <span class="sheet-action-icon"><app-icon name="diaper" [size]="19" /></span>
            <span>
              <span class="sheet-action-title" style="display: block;">Troca de fralda habitual</span>
              <span class="sheet-action-sub" style="display: block;">Registrar código U2 · Urina volume médio</span>
            </span>
          </span>
          <app-icon name="chevron-right" [size]="16" />
        </button>
      </div>

      <div class="sheet-secondary-links">
        <button type="button" class="btn btn-sm" (click)="openDetailed('feeding')">
          <span class="cat-dot feeding" aria-hidden="true"></span>
          <span>Amamentação e leite</span>
        </button>
        <button type="button" class="btn btn-sm" (click)="openDetailed('sleep')">
          <span class="cat-dot sleep" aria-hidden="true"></span>
          <span>Cronômetro de sono</span>
        </button>
        <button type="button" class="btn btn-sm" (click)="openDetailed('diapers')">
          <span class="cat-dot diaper" aria-hidden="true"></span>
          <span>Fralda detalhada</span>
        </button>
        <button type="button" class="btn btn-sm" (click)="openDetailed('health')">
          <span class="cat-dot health" aria-hidden="true"></span>
          <span>Dose segura</span>
        </button>
      </div>
    </dialog>
  `
})
export class QuickActionBarComponent implements AfterViewInit {
  readonly store = inject(RoutineStore);
  @Input() activeSection = 'dashboard';
  @Input() activeRoutineSubTab: 'sleep' | 'feeding' | 'diapers' = 'sleep';
  @Output() readonly navigateTab = new EventEmitter<QuickNavTarget>();

  @ViewChild('quickSheet') quickSheetRef?: ElementRef<HTMLDialogElement>;
  readonly isOpen = signal(false);

  get isFeedingActive(): boolean {
    return this.activeSection === 'routine' && this.activeRoutineSubTab === 'feeding';
  }

  ngAfterViewInit(): void {
    const dialog = this.quickSheetRef?.nativeElement;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;

    // Fallback obrigatório para navegadores sem suporte nativo a <dialog closedby="any"> (ex.: Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) {
          dialog.close();
        }
      });
    }
  }

  openQuickSheet(): void {
    const dialog = this.quickSheetRef?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
      this.isOpen.set(true);
    }
  }

  closeQuickSheet(): void {
    const dialog = this.quickSheetRef?.nativeElement;
    if (dialog?.open) {
      dialog.close();
    }
  }

  openDetailed(target: QuickNavTarget): void {
    this.closeQuickSheet();
    this.navigateTab.emit(target);
  }

  async quickBreast1Tap(): Promise<void> {
    this.closeQuickSheet();
    const nextSide = this.store.lastBreastSide() === 'Left' ? 'Right' : 'Left';
    await this.store.logQuickBreastfeeding({
      side: nextSide,
      leftDurationSeconds: nextSide === 'Left' ? 900 : 0,
      rightDurationSeconds: nextSide === 'Right' ? 900 : 0,
      hungerCueStage: 'Early',
      satietyCues: ['Mamou até ficar satisfeita', 'Colocada na posição vertical para arrotar']
    });
  }

  async quickNap1Tap(): Promise<void> {
    this.closeQuickSheet();
    await this.store.logSleepSession({
      sleepType: 'Nap',
      durationMinutes: 60,
      sleepLocation: 'Crib',
      fallingAsleepMethod: 'Canções de ninar suaves e leitura',
      sleepQuality: 'Good',
      awakeningsCount: 0,
      hadResistance: false,
      notes: 'Sono registrado via registro rápido (de barriga para cima, lugar tranquilo, arejado e limpo, pág. 17).'
    });
  }

  async quickDiaper1Tap(): Promise<void> {
    this.closeQuickSheet();
    await this.store.logQuickDiaper({
      code: 'U2',
      volumeLevel: 2,
      barrierCreamApplied: true,
      notes: 'Troca de fralda U2 (limpeza preferencialmente com água, sem uso de talco, pág. 18) registrada via atalho rápido.'
    });
  }
}
