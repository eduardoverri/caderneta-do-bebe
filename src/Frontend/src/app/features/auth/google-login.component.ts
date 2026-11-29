import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { RoutineStore } from '../../core/state/routine.store';
import { PopupAlertService } from '../../core/services/popup-alert.service';
import { NightModeToggleComponent } from '../../shared/components/night-mode-toggle/night-mode-toggle.component';

@Component({
  selector: 'app-google-login',
  standalone: true,
  imports: [FormsModule, NightModeToggleComponent],
  styles: [`
    .login-stage {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background:
        radial-gradient(900px 460px at 50% -10%, var(--accent-soft), transparent 70%),
        var(--bg-canvas);
      padding: calc(1rem + env(safe-area-inset-top, 0px)) var(--space-4) var(--space-5);
    }

    .login-topbar {
      max-width: 960px;
      width: 100%;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .login-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
    }

    .login-brand-name {
      font-family: var(--font-editorial);
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .login-center {
      max-width: 720px;
      width: 100%;
      margin: auto;
      padding: var(--space-5) 0;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-4);
    }

    .login-heading {
      font-family: var(--font-editorial);
      font-size: clamp(2.4rem, 6vw, 4.25rem);
      font-weight: 600;
      line-height: 1.02;
      letter-spacing: -0.03em;
      color: var(--text-primary);
      max-width: 16ch;
    }

    .login-lead {
      font-size: var(--text-body);
      color: var(--text-secondary);
      max-width: 48ch;
      line-height: 1.6;
    }

    .login-cta-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
      width: 100%;
      max-width: 340px;
    }

    .login-google-slot {
      min-height: 44px;
      display: flex;
      justify-content: center;
      width: 100%;
    }

    .login-illustration-frame {
      margin-top: var(--space-4);
      width: 100%;
      max-width: 580px;
      border-radius: var(--radius-xl);
      border: 1px solid var(--border-hairline);
      background: var(--bg-surface);
      padding: 0.65rem;
      box-shadow: var(--shadow-subtle);
    }

    .login-illustration {
      width: 100%;
      height: auto;
      max-height: 380px;
      object-fit: contain;
      background: #F6CBE2;
      border-radius: var(--radius-md);
      display: block;
    }

    .login-footer {
      max-width: 720px;
      width: 100%;
      margin: 0 auto;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .login-dev-config {
      width: 100%;
      max-width: 520px;
      text-align: left;
    }

    .auth-loading-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(12, 11, 10, 0.52);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      cursor: wait;
      user-select: none;
    }

    .auth-loading-modal {
      background: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-hairline);
      border-radius: var(--radius-lg);
      padding: 1.75rem 2rem;
      max-width: 360px;
      width: 100%;
      text-align: center;
      box-shadow: var(--shadow-floating);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.9rem;
    }

    .auth-spinner {
      width: 32px;
      height: 32px;
      border: 2.5px solid var(--border-hairline);
      border-top-color: var(--accent-primary);
      border-radius: 50%;
      animation: authSpin 800ms linear infinite;
    }

    @keyframes authSpin {
      to { transform: rotate(360deg); }
    }
  `],
  template: `
    @if (isLoading()) {
      <div
        class="auth-loading-overlay"
        role="status"
        aria-live="polite"
        aria-label="Autenticação em andamento"
        tabindex="-1">
        <div class="auth-loading-modal">
          <div class="auth-spinner" aria-hidden="true"></div>
          <div>
            <h2 class="text-heading" style="justify-content: center;">Entrando na sua caderneta</h2>
            <p class="text-sm text-secondary" style="margin-top: 0.25rem;">
              Conectando sua conta Google e carregando os registros.
            </p>
          </div>
        </div>
      </div>
    }

    <div class="login-stage">
      <header class="login-topbar">
        <div class="login-brand">
          <img src="app-icon.svg" alt="" class="pwa-brand-logo" />
          <span class="login-brand-name">Caderneta do Bebê</span>
        </div>
        <app-night-mode-toggle />
      </header>

      <section class="login-center">
        <h1 class="login-heading">A caderneta do seu filho, viva todos os dias</h1>
        <p class="login-lead">
          Acompanhe sono, mamadas, vacinas e o crescimento com a 5ª edição oficial da Caderneta da Criança em um só lugar.
        </p>

        <div class="login-cta-wrap">
          <div class="login-google-slot" [style.display]="gisButtonRendered() ? 'flex' : 'none'">
            <div #googleBtnContainer></div>
          </div>

          @if (!gisButtonRendered()) {
            <button
              type="button"
              class="btn btn-primary"
              style="width: 100%; min-height: 46px;"
              [disabled]="isLoading()"
              (click)="signInWithGoogleSsoPopup()">
              <span>{{ isLoading() ? 'Conectando...' : 'Entrar com o Google' }}</span>
            </button>
          }

          @if (!authService.googleClientId() && authService.allowClientIdConfig()) {
            <p class="text-sm" style="color: var(--semantic-warning-ink);">
              Defina o Google OAuth Client ID nas configurações locais abaixo para entrar.
            </p>
          }
        </div>

        <figure class="login-illustration-frame">
          <img
            src="imagens/p001_ilustracao_capa.jpg"
            alt="Ilustração oficial da Caderneta da Criança do Ministério da Saúde"
            class="login-illustration" />
        </figure>
      </section>

      <footer class="login-footer">
        <p class="text-sm text-muted">
          Baseado na Caderneta da Criança (5ª ed., Ministério da Saúde)
        </p>

        @if (authService.allowClientIdConfig()) {
          <details class="info-disclosure login-dev-config" [open]="!authService.googleClientId()">
            <summary>Configuração local de autenticação Google</summary>
            <div class="info-disclosure-body">
              <div class="field">
                <label class="field-label" for="oauth-client-id">Google Cloud OAuth 2.0 Client ID</label>
                <div class="row">
                  <input
                    id="oauth-client-id"
                    type="text"
                    class="input-field"
                    style="flex: 1; min-width: 220px;"
                    [(ngModel)]="clientIdInput"
                    placeholder="seu-client-id.apps.googleusercontent.com" />
                  <button type="button" class="btn btn-primary" (click)="saveClientId()">Salvar</button>
                </div>
              </div>
              <p class="text-sm text-muted">
                Em Google Cloud Console, adicione <code>http://localhost:4200</code> nas origens JavaScript autorizadas.
              </p>
            </div>
          </details>
        }
      </footer>
    </div>
  `
})
export class GoogleLoginComponent implements AfterViewInit {
  readonly authService = inject(AuthService);
  readonly routineStore = inject(RoutineStore);
  private readonly popupAlert = inject(PopupAlertService);

  @ViewChild('googleBtnContainer') googleBtnContainer?: ElementRef<HTMLDivElement>;
  @Output() readonly loggedIn = new EventEmitter<void>();

  readonly isLoading = signal(false);
  readonly gisButtonRendered = signal(false);
  clientIdInput = '';

  async ngAfterViewInit(): Promise<void> {
    const serverClientId = await this.authService.loadServerSsoConfig();
    this.clientIdInput = serverClientId;
    this.waitForGoogleScriptAndRender();
  }

  async signInWithGoogleSsoPopup(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.authService.signInWithGoogleOAuthPopup();
      await this.routineStore.initialize();
      this.loggedIn.emit();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Não foi possível concluir a autenticação com o Google.';
      this.popupAlert.error(msg, 'Falha na autenticação', { skipHistory: true });
    } finally {
      this.isLoading.set(false);
    }
  }

  async saveClientId(): Promise<void> {
    if (!this.clientIdInput.trim()) {
      this.popupAlert.incompleteForm('Informe o Google Cloud OAuth 2.0 Client ID antes de salvar.');
      return;
    }
    await this.authService.setGoogleClientId(this.clientIdInput);
    this.tryRenderOfficialGoogleButton();
  }

  private waitForGoogleScriptAndRender(attempt = 0): void {
    if (typeof window === 'undefined') return;
    if (window.google?.accounts?.id) {
      this.tryRenderOfficialGoogleButton();
    } else if (attempt < 20) {
      setTimeout(() => this.waitForGoogleScriptAndRender(attempt + 1), 250);
    }
  }

  private tryRenderOfficialGoogleButton(): void {
    if (typeof window === 'undefined' || !this.googleBtnContainer?.nativeElement) return;
    const g = window.google?.accounts?.id;
    const clientId = this.authService.googleClientId();
    if (g && clientId) {
      try {
        this.googleBtnContainer.nativeElement.innerHTML = '';
        g.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: async (response: { credential: string }) => {
            this.isLoading.set(true);
            try {
              await this.authService.signInWithGoogleCredential(response.credential);
              await this.routineStore.initialize();
              this.loggedIn.emit();
            } catch {
              this.popupAlert.error(
                'Não foi possível validar sua sessão no servidor.',
                'Erro de autenticação',
                { skipHistory: true }
              );
            } finally {
              this.isLoading.set(false);
            }
          }
        });
        g.renderButton(this.googleBtnContainer.nativeElement, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          width: 320
        });
        this.gisButtonRendered.set(true);
        g.prompt();
      } catch {
        this.gisButtonRendered.set(false);
      }
    }
  }
}
