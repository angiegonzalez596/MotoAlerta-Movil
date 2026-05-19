import { Component, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner, ToastController } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';
import { VehicleService } from '../../services/vehicle.service';
import { NotificationService } from '../../services/notification.service';
import { Vehicle } from '../../models/vehicle';

@Component({
  selector: 'app-vehicle-form',
  templateUrl: './vehicle-form.page.html',
  standalone: true,
  imports: [NgIf, FormsModule, RouterLink, IonContent, IonSpinner]
})
export class VehicleFormPage implements OnInit {
  vehicleId: string | null = null;
  isEdit = false;
  loading = false;
  saving = false;

  placa = '';
  marca = '';
  modelo = '';
  anio: number | null = null;
  fechaCompra = '';
  soat = '';
  tecnomecanica = '';
  aceite = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private vehicleService: VehicleService,
    private notificationService: NotificationService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.vehicleId = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.vehicleId;

    if (this.isEdit && this.vehicleId) {
      const cached = this.vehicleService.getVehicleSync(this.vehicleId);
      if (cached) {
        this.patchForm(cached);
        return;
      }
      this.loading = true;
      this.vehicleService.getVehicle(this.vehicleId).subscribe({
        next: (v) => {
          if (v) this.patchForm(v);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  private patchForm(v: Vehicle) {
    this.placa = v.placa;
    this.marca = v.marca;
    this.modelo = v.modelo;
    this.anio = v.anio ?? null;
    this.fechaCompra = v.fechaCompra ?? '';
    this.soat = v.soat;
    this.tecnomecanica = v.tecnomecanica;
    this.aceite = v.aceite;
  }

  async save() {
    const user = this.authService.currentUser;
    if (!user) {
      await this.router.navigateByUrl('/login');
      return;
    }

    if (!this.placa || !this.marca || !this.modelo || !this.soat || !this.tecnomecanica || !this.aceite) {
      await this.showToast('Completa los campos obligatorios');
      return;
    }

    const data: Omit<Vehicle, 'id'> = {
      userId: user.uid,
      placa: this.placa.trim().toUpperCase(),
      marca: this.marca.trim(),
      modelo: this.modelo.trim(),
      anio: this.anio ?? undefined,
      fechaCompra: this.fechaCompra || undefined,
      soat: this.soat,
      tecnomecanica: this.tecnomecanica,
      aceite: this.aceite
    };

    this.saving = true;
    try {
      if (this.isEdit && this.vehicleId) {
        await this.vehicleService.updateVehicle(this.vehicleId, data);
        await this.notificationService.scheduleVehicleAlerts({
          ...data,
          id: this.vehicleId
        });
        await this.showToast('Vehículo actualizado');
      } else {
        const ref = await this.vehicleService.addVehicle(data);
        await this.notificationService.scheduleVehicleAlerts({
          ...data,
          id: ref.id
        });
        await this.showToast('Vehículo registrado');
      }
      await this.router.navigateByUrl('/tabs/home');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Error al guardar';
      await this.showToast(message);
    } finally {
      this.saving = false;
    }
  }

  async deleteVehicle() {
    if (!this.isEdit || !this.vehicleId) return;
    this.saving = true;
    try {
      await this.vehicleService.deleteVehicle(this.vehicleId);
      await this.showToast('Vehículo eliminado');
      await this.router.navigateByUrl('/tabs/home');
    } catch {
      await this.showToast('No se pudo eliminar');
    } finally {
      this.saving = false;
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
