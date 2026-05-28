import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner, ToastController } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';
import { MotoLogoComponent } from '../../components/moto-logo.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  standalone: true,
  imports: [
    NgIf,
    FormsModule,
    RouterLink,
    IonContent,
    IonSpinner,
    MotoLogoComponent
  ]
})
export class LoginPage {
  email = '';
  password = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async login() {
    if (!this.email || !this.password) {
      await this.showToast('Por favor completa todos los campos');
      return;
    }

    this.loading = true;
    try {
      await this.authService.login(this.email.trim(), this.password);
      await this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'No se pudo iniciar sesión';
      await this.showToast(message);
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'top',
      cssClass: 'ma-toast'
    });
    await toast.present();
  }
}
