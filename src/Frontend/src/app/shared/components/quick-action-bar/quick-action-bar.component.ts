import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { BabyStore } from '../../../core/state/baby.store';
import { RoutineStore } from '../../../core/state/routine.store';
import { IconComponent } from '../icon/icon.component';
import {
  QuickNavTarget,
  SmartQuickAction,
  buildSmartQuickActions
} from './quick-actions-by-age';

export type { QuickNavTarget } from './quick-actions-by-age';

@Component({
  selector: 'app-quick-action-bar',
  standalone: true,
  imports: [IconComponent],
  styles: [`
    .sheet-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: var(--space-4);
    }

    .sheet-heading-group {
      min-inline-size: 0;
      flex: 1 1 auto;
    }

    .sheet-title {
      font-size: var(--text-heading);
      font-weight: 700;
      line-height: 1.25;
      color: var(--text-primary);
      text-wrap: balance;
      overflow-wrap: break-word;
    }

    .sheet-stage-caption {
      margin-top: 0.2rem;
      font-size: var(--text-sm);
      color: var(--text-secondary);
      text-wrap: pretty;
      overflow-wrap: break-word;
    }

    .sheet-close-btn {
      flex-shrink: 0;
    }

    @media (pointer: coarse) {
      .sheet-close-btn {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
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
      gap: 0.75rem;
      width: 100%;
      min-block-size: 56px;
      padding: 0.8rem 0.95rem;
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
      min-inline-size: 0;
      flex: 1 1 auto;
    }

    .sheet-action-copy {
      min-inline-size: 0;
      flex: 1 1 auto;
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
      display: block;
      font-size: var(--text-body);
      font-weight: 600;
      line-height: 1.3;
      color: var(--text-primary);
      overflow-wrap: break-word;
    }

    .sheet-action-sub {
      display: block;
      margin-top: 0.1rem;
      font-size: var(--text-sm);
      line-height: 1.35;
      color: var(--text-secondary);
      text-wrap: pretty;
      overflow-wrap: break-word;
    }

    .sheet-action-trail {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      flex-shrink: 0;
      color: var(--topic-accent, var(--text-secondary));
    }

    .sheet-instant-tag {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.15rem 0.45rem;
      border-radius: 999px;
      background: var(--topic-bg-subtle, var(--bg-surface-subtle));
      border: 1px solid var(--topic-border, var(--border-hairline));
      color: var(--topic-accent, var(--accent-primary));
      white-space: nowrap;
    }
  `],
  template: `
    <button
      type="button"
      class="mobile-register-fab no-print"
      (click)="openQuickSheet()"
      aria-label="Abrir registro rápido de rotina"
      title="Registrar"
      aria-haspopup="dialog"
      [attr.aria-expanded]="isOpen()">
      <app-icon name="plus" [size]="26" [strokeWidth]="2.4" />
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
        [class.active]="activeSection === 'routine'"
        [attr.aria-current]="activeSection === 'routine' ? 'page' : null"
        (click)="navigateTab.emit('routine')">
        <app-icon name="clock" [size]="20" />
        <span>Rotina</span>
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
        <div class="sheet-heading-group">
          <h1 id="quick-sheet-title" class="sheet-title">Registro rápido</h1>
          <p class="sheet-stage-caption">
            @if (babyStore.activeBaby().name) {
              <span>{{ babyStore.activeBaby().name }} · </span>
            }
            <span>{{ quickPlan().stageLabel }}</span>
            @if (quickPlan().usedCorrectedAge) {
              <span> (idade corrigida)</span>
            }
          </p>
        </div>
        <button
          type="button"
          class="btn btn-icon sheet-close-btn"
          (click)="closeQuickSheet()"
          aria-label="Fechar folha de registro rápido">
          <app-icon name="x" [size]="18" />
        </button>
      </div>

      <div class="sheet-grid">
        @for (item of quickPlan().items; track item.id) {
          <button
            type="button"
            class="sheet-action"
            [attr.data-topic]="item.topic"
            (click)="executeAction(item)">
            <span class="sheet-action-lead">
              <span class="sheet-action-icon">
                <app-icon [name]="item.icon" [size]="19" />
              </span>
              <span class="sheet-action-copy">
                <span class="sheet-action-title">{{ item.title }}</span>
                <span class="sheet-action-sub">{{ item.subtitle }}</span>
              </span>
            </span>
            <span class="sheet-action-trail">
              @if (item.kind === 'instant') {
                <span class="sheet-instant-tag">1 toque</span>
              } @else {
                <app-icon name="chevron-right" [size]="16" />
              }
            </span>
          </button>
        }
      </div>
    </dialog>
  `
})
export class QuickActionBarComponent implements AfterViewInit {
  readonly store = inject(RoutineStore);
  readonly babyStore = inject(BabyStore);
  private readonly destroyRef = inject(DestroyRef);

  @Input() activeSection = 'dashboard';
  @Output() readonly navigateTab = new EventEmitter<QuickNavTarget>();

  @ViewChild('quickSheet') quickSheetRef?: ElementRef<HTMLDialogElement>;
  readonly isOpen = signal(false);

  readonly quickPlan = computed(() => {
    const activeAllergenTrialsCount = this.store
      .allergenTrials()
      .filter(item => item.trial.status === 'MonitoringActive').length;

    return buildSmartQuickActions({
      baby: this.babyStore.activeBaby(),
      lastBreastSide: this.store.lastBreastSide(),
      napCount: this.store.napCount(),
      expectedNaps: this.store.expectedNaps(),
      totalDiaperChanges: this.store.totalDiaperChanges(),
      isLowHydrationAlert: this.store.isLowHydrationAlert(),
      activeAllergenTrialsCount
    });
  });

  ngAfterViewInit(): void {
    const dialog = this.quickSheetRef?.nativeElement;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;

    // Fallback para navegadores sem suporte nativo a <dialog closedby="any"> (ex.: Safari):
    // exige pointerdown e pointerup fora do retângulo do diálogo para evitar fechamento por seleção de texto.
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (event: PointerEvent): boolean => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      let pressedOutside = false;
      const onPointerDown = (event: PointerEvent): void => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event: PointerEvent): void => {
        if (pressedOutside && isOutside(event) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };

      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      this.destroyRef.onDestroy(() => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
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

  executeAction(item: SmartQuickAction): void {
    if (item.kind === 'instant') {
      switch (item.instantAction) {
        case 'quick-breast':
          void this.quickBreast1Tap();
          return;
        case 'quick-nap':
          void this.quickNap1Tap();
          return;
        case 'quick-diaper':
          void this.quickDiaper1Tap();
          return;
      }
    }

    if (item.navTarget) {
      this.openDetailed(item.navTarget);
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
