import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, ToastController } from '@ionic/angular/standalone';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIf, RouterLink, IonContent, FormsModule],
  templateUrl: './profile.page.html'
})
export class ProfilePage implements OnInit {
  name = '';
  email = '';
  phone = '';
  avatarLetter = 'M';

  editing = false;
  saving = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadUser();
  }

  private loadUser() {
    const user = this.authService.currentUser;
    if (!user) return;

    this.name = user.fullName ?? '';
    this.email = user.email;
    this.phone = user.phone ?? '';
    this.avatarLetter = (this.name || this.email || 'M').charAt(0).toUpperCase();
  }

  startEdit() {
    this.editing = true;
  }

  cancelEdit() {
    this.editing = false;
    this.loadUser();
  }

  async saveProfile() {
    if (!this.name.trim()) {
      await this.showToast('El nombre no puede estar vacío');
      return;
    }

    this.saving = true;
    this.cdr.markForCheck();

    try {
      await this.authService.updateMe({
        fullName: this.name.trim(),
        phone: this.phone.trim() || null
      });

      this.editing = false;
      this.loadUser();
      await this.showToast('Perfil actualizado');
    } catch (e) {
      await this.showToast('No se pudo actualizar el perfil');
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  async logout() {
    await this.authService.logout();
    await this.router.navigateByUrl('/login', {
      replaceUrl: true
    });
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2500,
      position: 'top'
    });

    await toast.present();
  }
}