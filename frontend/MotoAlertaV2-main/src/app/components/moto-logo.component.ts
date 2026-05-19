import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-moto-logo',
  standalone: true,
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <circle cx="28" cy="28" r="28" fill="#FF4D00" />
      <path
        d="M12 30c0-7 5-12 10-12h2l4-6h8l2 4h4c3 0 4 2 4 4v2h-2v4H12v4z"
        fill="white"
      />
      <circle cx="16" cy="34" r="5" fill="white" stroke="#FF4D00" stroke-width="2" />
      <circle cx="40" cy="34" r="5" fill="white" stroke="#FF4D00" stroke-width="2" />
      <circle cx="16" cy="34" r="2" fill="#FF4D00" />
      <circle cx="40" cy="34" r="2" fill="#FF4D00" />
    </svg>
  `
})
export class MotoLogoComponent {
  @Input() size = 48;
}
