import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PopupAlertService, PopupAlertType } from '../../../core/services/popup-alert.service';
import { AppIconName, IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  imports: [DatePipe, IconComponent],
  styles: [`
    .alert-body {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      min-width: 0;
      flex: 1;
    }
    .alert-icon {
      margin-top: 2px;
    }
    .alert-content {
      min-width: 0;
      flex: 1;
    }
    .alert-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .alert-title {
      font-size: var(--text-sm);
      font-weight: 700;
    }
    .alert-time {
      font-size: var(--text-sm);
      opacity: 0.8;
    }
    .alert-msg {
      font-size: var(--text-body);
      margin-top: 0.15rem;
      word-break: break-word;
    }
  `],
  template: `
    @if (popupService.alerts().length > 0) {
      <div class="popup-overlay-stack no-print" role="region" aria-live="polite" aria-label="Notificações">
        @for (alert of popupService.alerts(); track alert.id) {
          <div
            [attr.role]="alert.type === 'error' || alert.type === 'warning' ? 'alert' : 'status'"
            class="popup-alert-card"
            [class.popup-success]="alert.type === 'success'"
            [class.popup-error]="alert.type === 'error'"
            [class.popup-warning]="alert.type === 'warning'"
            [class.popup-info]="alert.type === 'info'">
            <div class="alert-body">
              <app-icon class="alert-icon" [name]="getIconName(alert.type)" [size]="18" />
              <div class="alert-content">
                <div class="alert-head">
                  <span class="alert-title">{{ alert.title }}</span>
                  <span class="alert-time tabular">{{ alert.createdAt | date:'HH:mm' }}</span>
                </div>
                <p class="alert-msg">{{ alert.message }}</p>
              </div>
            </div>

            <button
              type="button"
              class="popup-close-btn"
              (click)="popupService.dismiss(alert.id)"
              aria-label="Fechar notificação"
              title="Fechar">
              <app-icon name="x" [size]="16" />
            </button>
          </div>
        }
      </div>
    }
  `
})
export class AlertBannerComponent {
  readonly popupService = inject(PopupAlertService);

  getIconName(type: PopupAlertType): AppIconName {
    switch (type) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert-triangle';
      case 'info':
        return 'info';
    }
  }
}
