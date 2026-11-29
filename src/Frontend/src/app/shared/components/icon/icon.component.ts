import { Component, Input } from '@angular/core';

export type AppIconName =
  | 'home'
  | 'moon'
  | 'sun'
  | 'droplet'
  | 'baby'
  | 'diaper'
  | 'book'
  | 'heart-pulse'
  | 'syringe'
  | 'pill'
  | 'ruler'
  | 'trophy'
  | 'bell'
  | 'menu'
  | 'x'
  | 'plus'
  | 'check'
  | 'check-circle'
  | 'alert-triangle'
  | 'alert-circle'
  | 'info'
  | 'clock'
  | 'play'
  | 'pause'
  | 'printer'
  | 'edit'
  | 'trash'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevrons-left'
  | 'chevrons-right'
  | 'users'
  | 'share'
  | 'logout'
  | 'settings'
  | 'utensils'
  | 'shield'
  | 'calendar'
  | 'bookmark'
  | 'milk'
  | 'thermometer'
  | 'file-text'
  | 'trending-up'
  | 'activity'
  | 'sparkles';

@Component({
  selector: 'app-icon',
  standalone: true,
  host: {
    class: 'app-icon',
    'aria-hidden': 'true'
  },
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      line-height: 1;
    }
    svg {
      display: block;
    }
  `],
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth"
      stroke-linecap="round"
      stroke-linejoin="round">
      @switch (name) {
        @case ('home') {
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9.5 21v-6h5v6" />
        }
        @case ('moon') {
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        }
        @case ('sun') {
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
        }
        @case ('droplet') {
          <path d="M12 2.69 6.34 10.3a7 7 0 1 0 11.32 0L12 2.69z" />
        }
        @case ('baby') {
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.5 10.5h.01M14.5 10.5h.01" stroke-width="2.4" />
          <path d="M9.5 14.8c.7.9 1.6 1.4 2.5 1.4s1.8-.5 2.5-1.4" />
          <path d="M12 3.5c0 1.8 1.2 2.8 2.5 2.8" />
        }
        @case ('diaper') {
          <path d="M4 7h16v3.5a7.5 7.5 0 0 1-4.5 6.88L14 18h-4l-1.5-.62A7.5 7.5 0 0 1 4 10.5V7z" />
          <path d="M4 10.5h3.5M16.5 10.5H20" />
        }
        @case ('book') {
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13z" />
          <path d="M8 3v18M12 8h4M12 12h4" />
        }
        @case ('heart-pulse') {
          <path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6z" />
          <path d="M7.5 12h2.2l1.3-2.5 2 5 1.3-2.5h2.2" />
        }
        @case ('syringe') {
          <path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
          <path d="m9 11 4 4M5 19l-3 3M14 4l6 6" />
        }
        @case ('pill') {
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z" />
          <path d="m8.5 8.5 7 7" />
        }
        @case ('ruler') {
          <path d="M21.3 8.7 15.3 2.7a1 1 0 0 0-1.4 0L2.7 13.9a1 1 0 0 0 0 1.4l6 6a1 1 0 0 0 1.4 0l11.2-11.2a1 1 0 0 0 0-1.4z" />
          <path d="m7.5 9.5 2 2M10.5 6.5l2 2M13.5 3.5l2 2M4.5 12.5l2 2" />
        }
        @case ('trophy') {
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M6 4h12v6a6 6 0 0 1-12 0V4z" />
          <path d="M12 16v4M8 20h8" />
        }
        @case ('bell') {
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5" />
          <path d="M10.3 20a2 2 0 0 0 3.4 0" />
        }
        @case ('menu') {
          <path d="M4 7h16M4 12h16M4 17h16" />
        }
        @case ('x') {
          <path d="M18 6 6 18M6 6l12 12" />
        }
        @case ('plus') {
          <path d="M12 5v14M5 12h14" />
        }
        @case ('check') {
          <path d="M20 6 9 17l-5-5" />
        }
        @case ('check-circle') {
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.3 2.3 4.7-5.3" />
        }
        @case ('alert-triangle') {
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4M12 17h.01" />
        }
        @case ('alert-circle') {
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4M12 16h.01" />
        }
        @case ('info') {
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4M12 8h.01" />
        }
        @case ('clock') {
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        }
        @case ('play') {
          <polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="none" />
        }
        @case ('pause') {
          <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
          <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
        }
        @case ('printer') {
          <path d="M6 9V3h12v6" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="7" rx="1" />
        }
        @case ('edit') {
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        }
        @case ('trash') {
          <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
          <path d="M19 6v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6M10 11v6M14 11v6" />
        }
        @case ('chevron-down') {
          <path d="m6 9 6 6 6-6" />
        }
        @case ('chevron-left') {
          <path d="m15 18-6-6 6-6" />
        }
        @case ('chevron-right') {
          <path d="m9 18 6-6-6-6" />
        }
        @case ('chevrons-left') {
          <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
        }
        @case ('chevrons-right') {
          <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
        }
        @case ('users') {
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        }
        @case ('share') {
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        }
        @case ('logout') {
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5M21 12H9" />
        }
        @case ('settings') {
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z" />
        }
        @case ('utensils') {
          <path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M19 3v18M19 3c-2.5 2-3.5 5-3.5 8.5H19" />
        }
        @case ('shield') {
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        }
        @case ('calendar') {
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        }
        @case ('bookmark') {
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
        }
        @case ('milk') {
          <path d="M8 2h8M9 2v3.5L6.5 9.5A3 3 0 0 0 6 11.2V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7.8a3 3 0 0 0-.5-1.7L15 5.5V2" />
          <path d="M6 13h12" />
        }
        @case ('thermometer') {
          <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
        }
        @case ('file-text') {
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        }
        @case ('trending-up') {
          <path d="M22 7 13.5 15.5 8.5 10.5 2 17" />
          <path d="M16 7h6v6" />
        }
        @case ('activity') {
          <path d="M22 12h-4l-3 8-6-16-3 8H2" />
        }
        @case ('sparkles') {
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
        }
      }
    </svg>
  `
})
export class IconComponent {
  @Input({ required: true }) name!: AppIconName;
  @Input() size = 18;
  @Input() strokeWidth = 1.75;
}
