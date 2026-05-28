import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { MotoLogoComponent } from './components/moto-logo.component';

const SPLASH_KEY = 'motoalerta_splash_seen';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet, MotoLogoComponent],
  template: `
    <div class="splash" [class.hidden]="!showSplash">
      <div class="splash-inner">
        <div class="splash-logo">
          <app-moto-logo [size]="56"></app-moto-logo>
        </div>
        <p class="splash-name">MotoAlerta</p>
        <p class="splash-tagline">Tu moto, siempre al día</p>
      </div>
    </div>
    <ion-app [class.app-hidden]="showSplash">
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
  styles: [
    `
      .app-hidden {
        visibility: hidden;
      }
    `
  ]
})
export class AppComponent implements OnInit {
  showSplash = !sessionStorage.getItem(SPLASH_KEY);

  ngOnInit() {
    if (!this.showSplash) return;
    sessionStorage.setItem(SPLASH_KEY, '1');
    setTimeout(() => {
      this.showSplash = false;
    }, 700);
  }
}
