import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from './core/auth/auth.service';
import { BabyStore } from './core/state/baby.store';
import { RoutineStore } from './core/state/routine.store';
import { OfflineSyncService } from './core/services/offline-sync.service';
import { FamilyRealtimeService } from './core/services/family-realtime.service';
import { PopupAlertService, PopupAlertType } from './core/services/popup-alert.service';
import { BabyAgePipe } from './shared/pipes/baby-age.pipe';
import { NightModeToggleComponent } from './shared/components/night-mode-toggle/night-mode-toggle.component';
import { AlertBannerComponent } from './shared/components/alert-banner/alert-banner.component';
import { LoadingOverlayComponent } from './shared/components/loading-overlay/loading-overlay.component';
import { LoadingOverlayService } from './core/services/loading-overlay.service';
import { QuickActionBarComponent, QuickNavTarget } from './shared/components/quick-action-bar/quick-action-bar.component';
import { AppIconName, IconComponent } from './shared/components/icon/icon.component';
import { GoogleLoginComponent } from './features/auth/google-login.component';
import { ChildrenManagerComponent } from './features/children/children-manager.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CadernetaHubComponent } from './features/caderneta/caderneta-hub.component';
import { SleepTrackerComponent } from './features/sleep-tracker/sleep-tracker.component';
import { FeedingMode, FeedingTrackerComponent } from './features/feeding-tracker/feeding-tracker.component';
import { DiapersTrackerComponent } from './features/diapers-tracker/diapers-tracker.component';
import { HealthComponent, HealthView } from './features/health-medications/health.component';
import { MilestonesComponent } from './features/milestones/milestones.component';
import { GrowthTab, GrowthTrackerComponent } from './features/growth-tracker/growth-tracker.component';

type PrimarySection = 'dashboard' | 'routine' | 'health' | 'development' | 'caderneta' | 'children';
type RoutineSubTab = 'sleep' | 'feeding' | 'diapers';
type DevelopmentSubTab = 'growth' | 'milestones';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    BabyAgePipe,
    NightModeToggleComponent,
    AlertBannerComponent,
    LoadingOverlayComponent,
    QuickActionBarComponent,
    IconComponent,
    GoogleLoginComponent,
    ChildrenManagerComponent,
    DashboardComponent,
    CadernetaHubComponent,
    SleepTrackerComponent,
    FeedingTrackerComponent,
    DiapersTrackerComponent,
    HealthComponent,
    MilestonesComponent,
    GrowthTrackerComponent
  ],
  styles: [`
    .header-panel-wrap {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 var(--space-4) var(--space-3);
    }

    .header-panel {
      background: var(--topic-bg, var(--bg-surface));
      border: 1px solid var(--topic-border, var(--border-hairline));
      border-radius: var(--radius-md);
      padding: var(--space-3) var(--space-4);
      box-shadow: var(--shadow-floating);
      max-height: 360px;
      overflow-y: auto;
    }

    .alert-bell-btn {
      position: relative;
    }

    .alert-count-dot {
      position: absolute;
      top: 5px;
      right: 5px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-primary);
    }

    .baby-menu-list {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .baby-menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      width: 100%;
      padding: 0.55rem 0.7rem;
      border: none;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--text-primary);
      text-align: left;
      cursor: pointer;
      transition: background-color 150ms var(--ease-out);
    }

    .baby-menu-item:hover {
      background: var(--bg-surface-subtle);
    }

    .baby-menu-item.active {
      background: var(--accent-soft);
      color: var(--accent-soft-ink);
      font-weight: 600;
    }

    .alert-history-item {
      padding: 0.65rem 0;
      border-top: 1px solid var(--border-hairline);
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
    }

    .alert-history-item:first-child {
      border-top: none;
      padding-top: 0;
    }

    .subnav-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      flex-wrap: wrap;
    }
  `],
  template: `
    <div class="pwa-shell" [class.has-bottom-dock]="authService.isAuthenticated() && babyStore.hasBabies()">
      <app-loading-overlay />
      <app-alert-banner />

      @if (authService.isAuthenticated()) {
        <header class="pwa-header no-print">
          <div class="pwa-header-inner">
            <button
              type="button"
              class="pwa-brand"
              (click)="selectSection('dashboard')"
              aria-label="Ir para a tela Hoje">
              <img src="app-icon.svg" alt="" class="pwa-brand-logo" />
              <span class="pwa-brand-title">Caderneta do Bebê</span>
            </button>

            <nav aria-label="Navegação principal" class="pwa-desktop-nav">
              @for (item of primaryNav; track item.id) {
                <button
                  type="button"
                  class="nav-link"
                  [class.active]="activeSection() === item.id"
                  (click)="selectSection(item.id)">
                  <span>{{ item.label }}</span>
                </button>
              }
            </nav>

            <div class="pwa-header-actions">
              @if (babyStore.hasBabies()) {
                <button
                  type="button"
                  class="baby-switcher-btn"
                  (click)="toggleProfilePanel()"
                  [attr.aria-expanded]="profileOpen()"
                  aria-label="Selecionar criança ou gerenciar conta">
                  <span class="baby-switcher-meta">
                    <span class="baby-switcher-name">{{ babyStore.activeBaby().name }}</span>
                    <span class="baby-switcher-age">{{ babyStore.activeBaby() | babyAge }}</span>
                  </span>
                  <app-icon name="chevron-down" [size]="15" />
                </button>

                <button
                  type="button"
                  class="btn btn-icon alert-bell-btn"
                  (click)="toggleAlertsPanel()"
                  [attr.aria-expanded]="alertsOpen()"
                  aria-label="Histórico de alertas"
                  title="Histórico de alertas">
                  <app-icon name="bell" [size]="18" />
                  @if (popupAlert.activeBabyAlerts().length > 0) {
                    <span class="alert-count-dot" aria-hidden="true"></span>
                  }
                </button>
              } @else {
                <button
                  type="button"
                  class="btn btn-sm btn-ghost"
                  (click)="switchGoogleAccount()">
                  <app-icon name="logout" [size]="16" />
                  <span>Sair</span>
                </button>
              }

              <app-night-mode-toggle />
            </div>
          </div>

          @if (alertsOpen() && babyStore.hasBabies()) {
            <div class="header-panel-wrap">
              <div class="header-panel" data-topic="timeline">
                <div class="row-between" style="margin-bottom: 0.75rem;">
                  <div class="row">
                    <app-icon name="bell" [size]="16" />
                    <span class="text-sm" style="font-weight: 700;">
                      Alertas recentes · {{ babyStore.activeBaby().name }} ({{ popupAlert.activeBabyAlerts().length }})
                    </span>
                  </div>
                  <div class="row">
                    @if (popupAlert.activeBabyAlerts().length > 0) {
                      <button
                        type="button"
                        class="btn btn-sm btn-ghost"
                        (click)="popupAlert.clearHistoryForBaby(babyStore.selectedBabyId())">
                        Limpar
                      </button>
                    }
                    <button
                      type="button"
                      class="btn btn-icon"
                      (click)="alertsOpen.set(false)"
                      aria-label="Fechar alertas">
                      <app-icon name="x" [size]="16" />
                    </button>
                  </div>
                </div>

                @if (popupAlert.activeBabyAlerts().length === 0) {
                  <p class="text-sm text-secondary" style="padding: 0.5rem 0;">
                    Nenhum alerta registrado para {{ babyStore.activeBaby().name }}.
                  </p>
                } @else {
                  <div>
                    @for (item of popupAlert.activeBabyAlerts(); track item.id) {
                      <div class="alert-history-item">
                        <app-icon
                          [name]="getAlertIconName(item.type)"
                          [size]="16"
                          [style.color]="getAlertColor(item.type)"
                          style="margin-top: 2px;" />
                        <div style="min-width: 0; flex: 1;">
                          <div class="row-between">
                            <span class="text-sm" style="font-weight: 600;">{{ item.title }}</span>
                            <span class="text-sm text-muted tabular">{{ item.createdAt | date:'dd/MM HH:mm' }}</span>
                          </div>
                          <p class="text-sm text-secondary" style="margin-top: 0.15rem;">{{ item.message }}</p>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }

          @if (profileOpen()) {
            <div class="header-panel-wrap">
              <div class="header-panel stack-sm" data-topic="family">
                <div class="row-between">
                  @if (authService.currentUser(); as gUser) {
                    <div>
                      <div class="text-sm" style="font-weight: 700;">{{ gUser.name }}</div>
                      <div class="text-sm text-muted">{{ gUser.email }}</div>
                    </div>
                  }
                  <button type="button" class="btn btn-sm btn-ghost" (click)="switchGoogleAccount()">
                    <app-icon name="logout" [size]="15" />
                    <span>Sair</span>
                  </button>
                </div>

                <hr class="divider" style="margin: 0.4rem 0;" />

                <div class="baby-menu-list">
                  @for (b of babyStore.babies(); track b.id) {
                    <button
                      type="button"
                      class="baby-menu-item"
                      [class.active]="babyStore.selectedBabyId() === b.id"
                      (click)="onBabyChange(b.id)">
                      <span>{{ b.name }}</span>
                      <span class="text-sm text-muted">{{ b | babyAge }}</span>
                    </button>
                  }
                </div>

                <div class="row" style="margin-top: 0.35rem;">
                  <button
                    type="button"
                    class="btn btn-sm"
                    (click)="selectSection('children')">
                    <app-icon name="users" [size]="15" />
                    <span>Gerenciar crianças e compartilhamento</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-ghost"
                    (click)="selectSection('routine')">
                    <app-icon name="clock" [size]="15" />
                    <span>Abrir rotina detalhada</span>
                  </button>
                </div>
              </div>
            </div>
          }
        </header>
      }

      <main class="pwa-content" [class.auth-view]="!authService.isAuthenticated()">
        @if (!authService.isAuthenticated()) {
          <app-google-login (loggedIn)="onUserAuthenticated()" />
        } @else {
          @if (!babyStore.hasBabies() && activeSection() !== 'children') {
            <app-children-manager (childSelected)="selectSection('dashboard')" />
          } @else {
            @switch (activeSection()) {
              @case ('dashboard') {
                <app-dashboard (openRoutine)="openQuickTarget($event)" />
              }
              @case ('routine') {
                <div class="stack">
                  <div class="subnav-strip">
                    <div class="segmented-bar" role="tablist" aria-label="Registros de rotina">
                      <button
                        type="button"
                        role="tab"
                        class="segmented-btn"
                        data-topic="sleep"
                        [attr.aria-selected]="routineSubTab() === 'sleep'"
                        [class.active]="routineSubTab() === 'sleep'"
                        (click)="selectRoutineSubTab('sleep')">
                        <app-icon name="moon" [size]="15" />
                        <span>Sono</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        class="segmented-btn"
                        data-topic="feeding"
                        [attr.aria-selected]="routineSubTab() === 'feeding'"
                        [class.active]="routineSubTab() === 'feeding'"
                        (click)="selectRoutineSubTab('feeding')">
                        <app-icon name="droplet" [size]="15" />
                        <span>Alimentação</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        class="segmented-btn"
                        data-topic="diaper"
                        [attr.aria-selected]="routineSubTab() === 'diapers'"
                        [class.active]="routineSubTab() === 'diapers'"
                        (click)="selectRoutineSubTab('diapers')">
                        <app-icon name="diaper" [size]="15" />
                        <span>Fraldas</span>
                      </button>
                    </div>
                  </div>

                  @switch (routineSubTab()) {
                    @case ('sleep') { <app-sleep-tracker /> }
                    @case ('feeding') { <app-feeding-tracker [(activeMode)]="feedingMode" /> }
                    @case ('diapers') { <app-diapers-tracker /> }
                  }
                </div>
              }
              @case ('health') {
                <app-health-medications [(activeView)]="healthView" />
              }
              @case ('development') {
                <div class="stack">
                  <div class="subnav-strip">
                    <div class="segmented-bar" role="tablist" aria-label="Crescimento e desenvolvimento">
                      <button
                        type="button"
                        role="tab"
                        class="segmented-btn"
                        data-topic="growth"
                        [attr.aria-selected]="developmentSubTab() === 'growth'"
                        [class.active]="developmentSubTab() === 'growth'"
                        (click)="selectDevelopmentSubTab('growth')">
                        <app-icon name="ruler" [size]="15" />
                        <span>Medidas e curvas OMS</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        class="segmented-btn"
                        data-topic="milestone"
                        [attr.aria-selected]="developmentSubTab() === 'milestones'"
                        [class.active]="developmentSubTab() === 'milestones'"
                        (click)="selectDevelopmentSubTab('milestones')">
                        <app-icon name="trophy" [size]="15" />
                        <span>Marcos e M-CHAT</span>
                      </button>
                    </div>
                  </div>

                  @switch (developmentSubTab()) {
                    @case ('growth') { <app-growth-tracker [(activeTab)]="growthTab" /> }
                    @case ('milestones') { <app-milestones /> }
                  }
                </div>
              }
              @case ('caderneta') {
                <app-caderneta-hub />
              }
              @case ('children') {
                <app-children-manager (childSelected)="selectSection('dashboard')" />
              }
            }
          }
        }
      </main>

      @if (authService.isAuthenticated() && babyStore.hasBabies()) {
        <app-quick-action-bar
          [activeSection]="activeSection()"
          (navigateTab)="openQuickTarget($event)" />
      }
    </div>
  `
})
export class AppComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly babyStore = inject(BabyStore);
  readonly routineStore = inject(RoutineStore);
  readonly offlineSync = inject(OfflineSyncService);
  readonly realtime = inject(FamilyRealtimeService);
  readonly popupAlert = inject(PopupAlertService);
  readonly loadingOverlay = inject(LoadingOverlayService);

  readonly activeSection = signal<PrimarySection>('dashboard');
  readonly routineSubTab = signal<RoutineSubTab>('sleep');
  readonly feedingMode = signal<FeedingMode>('BREAST_MILK');
  readonly healthView = signal<HealthView>('VACCINES');
  readonly growthTab = signal<GrowthTab>('HISTORY');
  readonly developmentSubTab = signal<DevelopmentSubTab>('growth');
  readonly profileOpen = signal<boolean>(false);
  readonly alertsOpen = signal<boolean>(false);

  readonly primaryNav: { id: PrimarySection; label: string }[] = [
    { id: 'dashboard', label: 'Hoje' },
    { id: 'routine', label: 'Rotina' },
    { id: 'health', label: 'Saúde' },
    { id: 'development', label: 'Crescimento' },
    { id: 'caderneta', label: 'Caderneta' }
  ];

  readonly currentTitle = computed(() =>
    this.primaryNav.find(n => n.id === this.activeSection())?.label ?? 'Caderneta do Bebê'
  );

  async ngOnInit(): Promise<void> {
    if (this.authService.isAuthenticated()) {
      await this.loadingOverlay.runWithLoading(async () => {
        const valid = await this.authService.verifyExistingSession();
        if (valid) {
          await this.routineStore.initialize();
        }
      }, 'Carregando dados iniciais do bebê...');
    }
  }

  async selectSection(section: PrimarySection): Promise<void> {
    const isSame = this.activeSection() === section;
    this.activeSection.set(section);
    this.profileOpen.set(false);
    this.alertsOpen.set(false);

    if (isSame && this.authService.isAuthenticated()) {
      await this.refreshCurrentView();
    }
  }

  selectRoutineSubTab(sub: RoutineSubTab): void {
    this.routineSubTab.set(sub);
  }

  selectDevelopmentSubTab(sub: DevelopmentSubTab): void {
    this.developmentSubTab.set(sub);
  }

  openQuickTarget(target: QuickNavTarget): void {
    this.profileOpen.set(false);
    this.alertsOpen.set(false);
    switch (target) {
      case 'dashboard':
        this.activeSection.set('dashboard');
        break;
      case 'routine':
        void this.selectSection('routine');
        break;
      case 'sleep':
      case 'diapers':
        this.routineSubTab.set(target);
        this.activeSection.set('routine');
        break;
      case 'feeding':
        this.feedingMode.set('BREAST_MILK');
        this.routineSubTab.set('feeding');
        this.activeSection.set('routine');
        break;
      case 'solids':
        this.feedingMode.set('SOLIDS');
        this.routineSubTab.set('feeding');
        this.activeSection.set('routine');
        break;
      case 'allergens':
        this.feedingMode.set('ALLERGENS');
        this.routineSubTab.set('feeding');
        this.activeSection.set('routine');
        break;
      case 'health':
        this.activeSection.set('health');
        break;
      case 'vaccines':
        this.healthView.set('VACCINES');
        this.activeSection.set('health');
        break;
      case 'medications':
        this.healthView.set('MEDICATIONS');
        this.activeSection.set('health');
        break;
      case 'growth':
        this.growthTab.set('HISTORY');
        this.developmentSubTab.set('growth');
        this.activeSection.set('development');
        break;
      case 'growth-form':
        this.growthTab.set('FORM');
        this.developmentSubTab.set('growth');
        this.activeSection.set('development');
        break;
      case 'milestones':
        this.developmentSubTab.set('milestones');
        this.activeSection.set('development');
        break;
      case 'caderneta':
        this.activeSection.set('caderneta');
        break;
    }
  }

  private async refreshCurrentView(): Promise<void> {
    const babyId = this.babyStore.selectedBabyId();
    const section = this.activeSection();
    if (section === 'children') {
      await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshChildren(), 'Atualizando cadastro das crianças...');
      return;
    }
    if (!babyId) return;

    switch (section) {
      case 'dashboard':
        await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshDashboard(babyId), 'Atualizando rotina diária...');
        break;
      case 'routine': {
        const sub = this.routineSubTab();
        if (sub === 'sleep') {
          await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshSleep(babyId), 'Atualizando registros de sono...');
        } else if (sub === 'feeding') {
          await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshFeeding(babyId), 'Atualizando alimentação e alérgenos...');
        } else {
          await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshDiapers(babyId), 'Atualizando registros de fraldas...');
        }
        break;
      }
      case 'health':
        await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshHealth(babyId), 'Atualizando vacinas e medicações...');
        break;
      case 'development': {
        if (this.developmentSubTab() === 'growth') {
          await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshGrowth(babyId), 'Atualizando curvas de crescimento...');
        } else {
          await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshMilestones(babyId), 'Atualizando marcos do desenvolvimento...');
        }
        break;
      }
      case 'caderneta':
        await this.loadingOverlay.runWithLoading(() => this.routineStore.refreshCaderneta(babyId), 'Atualizando Caderneta da Criança...');
        break;
    }
  }

  toggleAlertsPanel(): void {
    const next = !this.alertsOpen();
    this.alertsOpen.set(next);
    if (next) this.profileOpen.set(false);
  }

  toggleProfilePanel(): void {
    const next = !this.profileOpen();
    this.profileOpen.set(next);
    if (next) this.alertsOpen.set(false);
  }

  getAlertIconName(type: PopupAlertType): AppIconName {
    switch (type) {
      case 'success': return 'check-circle';
      case 'error': return 'alert-circle';
      case 'warning': return 'alert-triangle';
      case 'info': return 'info';
    }
  }

  getAlertColor(type: PopupAlertType): string {
    switch (type) {
      case 'success': return 'var(--semantic-ok)';
      case 'error': return 'var(--semantic-critical)';
      case 'warning': return 'var(--semantic-warning)';
      case 'info': return 'var(--accent-primary)';
    }
  }

  async onUserAuthenticated(): Promise<void> {
    await this.loadingOverlay.runWithLoading(async () => {
      await this.routineStore.initialize();
    }, 'Carregando dados da rotina...');
    this.activeSection.set(this.babyStore.hasBabies() ? 'dashboard' : 'children');
  }

  async onBabyChange(babyId: string): Promise<void> {
    this.profileOpen.set(false);
    await this.loadingOverlay.runWithLoading(async () => {
      this.babyStore.selectBaby(babyId);
      await this.routineStore.refreshAllForBaby(babyId, true);
    }, `Carregando dados de ${this.babyStore.activeBaby()?.name || 'bebê'}...`);
  }

  switchGoogleAccount(): void {
    this.profileOpen.set(false);
    this.alertsOpen.set(false);
    this.authService.signOut();
  }
}
