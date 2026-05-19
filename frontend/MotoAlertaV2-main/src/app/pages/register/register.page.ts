import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner, ToastController } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  standalone: true,
  imports: [NgIf, FormsModule, RouterLink, IonContent, IonSpinner]
})
export class RegisterPage {
  email = '';
  password = '';
  confirmPassword = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async register() {
    if (!this.email || !this.password) {
      await this.showToast('Completa todos los campos');
      return;
    }
    if (this.password.length < 6) {
      await this.showToast('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (this.password !== this.confirmPassword) {
      await this.showToast('Las contraseñas no coinciden');
      return;
    }

    this.loading = true;
    try {
      await this.authService.register(this.email.trim(), this.password);
      await this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'No se pudo registrar';
      await this.showToast(message);
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'top'
    });
    await toast.present();
  }
}
