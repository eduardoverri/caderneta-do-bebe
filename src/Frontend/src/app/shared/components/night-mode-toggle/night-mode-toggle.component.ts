import { Component, signal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-night-mode-toggle',
  standalone: true,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="btn btn-icon"
      (click)="toggleScheme()"
      [title]="isDarkRendered() ? 'Modo madrugada ativo (alternar para modo dia)' : 'Modo dia ativo (alternar para modo madrugada)'"
      [attr.aria-label]="isDarkRendered() ? 'Alternar para modo dia' : 'Alternar para modo madrugada'">
      @if (isDarkRendered()) {
        <app-icon name="sun" [size]="18" />
      } @else {
        <app-icon name="moon" [size]="18" />
      }
    </button>
  `
})
export class NightModeToggleComponent {
  readonly isDarkRendered = signal<boolean>(this.computeCurrentRenderedDark());

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === 'color-scheme') {
          this.applyMeta(e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark');
          this.isDarkRendered.set(this.computeCurrentRenderedDark());
        }
      });

      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', () => {
        const stored = this.readStoredScheme();
        if (!stored) {
          this.applyMeta('light dark');
          this.isDarkRendered.set(this.computeCurrentRenderedDark());
        }
      });
    }
  }

  toggleScheme(): void {
    const currentlyDark = this.computeCurrentRenderedDark();
    const target: 'light' | 'dark' = currentlyDark ? 'light' : 'dark';
    const systemPrefersDark =
      typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const systemScheme: 'light' | 'dark' = systemPrefersDark ? 'dark' : 'light';

    try {
      if (target === systemScheme) {
        localStorage.removeItem('color-scheme');
        this.applyMeta('light dark');
      } else {
        localStorage.setItem('color-scheme', target);
        this.applyMeta(target);
      }
    } catch {
      this.applyMeta(target);
    }

    this.isDarkRendered.set(target === 'dark');
  }

  private readStoredScheme(): 'light' | 'dark' | null {
    try {
      const val = localStorage.getItem('color-scheme');
      return val === 'light' || val === 'dark' ? val : null;
    } catch {
      return null;
    }
  }

  private applyMeta(content: 'light' | 'dark' | 'light dark'): void {
    if (typeof document === 'undefined') return;
    const metaScheme = document.querySelector('meta[name="color-scheme"]') as HTMLMetaElement | null;
    if (metaScheme) {
      metaScheme.content = content;
    }
    const isDark =
      content === 'dark' ||
      (content === 'light dark' &&
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    const metaTheme = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (metaTheme) {
      metaTheme.content = isDark ? '#0C0B0A' : '#F6F8F7';
    }
  }

  private computeCurrentRenderedDark(): boolean {
    if (typeof document === 'undefined') return false;
    const meta = document.querySelector('meta[name="color-scheme"]') as HTMLMetaElement | null;
    const val = meta?.content ?? this.readStoredScheme() ?? 'light dark';
    if (val === 'dark') return true;
    if (val === 'light') return false;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
