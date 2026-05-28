import { Component, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner, ToastController } from '@ionic/angular/standalone';

import { Maintenance, MaintenanceType } from '../../models/maintenance';
import { MaintenanceService } from '../../services/maintenance.service';

@Component({
  selector: 'app-maintenances',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, FormsModule, RouterLink, IonContent, IonSpinner],
  templateUrl: './maintenances.page.html'
})
export class MaintenancesPage implements OnInit {
  motorcycleId = '';

  loading = true;
  saving = false;

  maintenances: Maintenance[] = [];

  type: MaintenanceType = 'OIL';
  date = '';
  mileageKm: number | null = null;
  description = '';
  nextSuggestedDate = '';
  nextSuggestedMileageKm: number | null = null;
  costCop: number | null = null;

  editingId: string | null = null;
  editType: MaintenanceType = 'OIL';
  editDate = '';
  editMileageKm: number | null = null;
  editDescription = '';
  editNextSuggestedDate = '';
  editNextSuggestedMileageKm: number | null = null;
  editCostCop: number | null = null;
  returnTo = '/tabs/moto';

  readonly maintenanceTypes: MaintenanceType[] = [
    'OIL',
    'TIRES',
    'BRAKES',
    'CHAIN',
    'BATTERY',
    'OTHER'
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private maintenanceService: MaintenanceService,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() {
    this.motorcycleId = this.route.snapshot.paramMap.get('id') ?? '';
    this.returnTo = this.route.snapshot.queryParamMap.get('returnTo') ?? '/tabs/moto';
    await this.loadMaintenances();
  }

  async loadMaintenances() {
    this.loading = true;

    try {
      this.maintenances =
        await this.maintenanceService.listByMotorcycle(this.motorcycleId);
    } catch {
      await this.showToast('No se pudieron cargar los mantenimientos');
    } finally {
      this.loading = false;
    }
  }

  async saveMaintenance() {
    if (!this.date || !this.description || this.mileageKm == null) {
      await this.showToast('Completa fecha, kilometraje y descripción');
      return;
    }

    this.saving = true;

    try {
      await this.maintenanceService.createMaintenance(this.motorcycleId, {
        type: this.type,
        date: this.date,
        mileageKm: this.mileageKm,
        description: this.description.trim(),
        nextSuggestedDate: this.nextSuggestedDate || undefined,
        nextSuggestedMileageKm: this.nextSuggestedMileageKm ?? undefined,
        costCop: this.costCop ?? undefined
      });

      this.date = '';
      this.mileageKm = null;
      this.description = '';
      this.nextSuggestedDate = '';
      this.nextSuggestedMileageKm = null;
      this.costCop = null;

      await this.loadMaintenances();
      await this.showToast('Mantenimiento guardado');
    } catch {
      await this.showToast('No se pudo guardar');
    } finally {
      this.saving = false;
    }
  }

  startEdit(item: Maintenance) {
    this.editingId = item.id ?? null;
    this.editType = item.type;
    this.editDate = item.date?.substring(0, 10);
    this.editMileageKm = item.mileageKm;
    this.editDescription = item.description;
    this.editNextSuggestedDate = item.nextSuggestedDate?.substring(0, 10) ?? '';
    this.editNextSuggestedMileageKm = item.nextSuggestedMileageKm ?? null;
    this.editCostCop = item.costCop ?? null;
  }

  cancelEdit() {
    this.editingId = null;
  }

  async saveEdit(item: Maintenance) {
    if (!item.id) return;

    if (!this.editDate || !this.editDescription || this.editMileageKm == null) {
      await this.showToast('Completa fecha, kilometraje y descripción');
      return;
    }

    try {
      await this.maintenanceService.updateMaintenance(item.id, {
        type: this.editType,
        date: this.editDate,
        mileageKm: this.editMileageKm,
        description: this.editDescription.trim(),
        nextSuggestedDate: this.editNextSuggestedDate || undefined,
        nextSuggestedMileageKm: this.editNextSuggestedMileageKm ?? undefined,
        costCop: this.editCostCop ?? undefined
      });

      this.editingId = null;
      await this.loadMaintenances();
      await this.showToast('Mantenimiento actualizado');
    } catch {
      await this.showToast('No se pudo actualizar');
    }
  }

  async deleteMaintenance(item: Maintenance) {
    if (!item.id) return;

    const ok = confirm(`¿Eliminar ${this.maintenanceLabel(item.type)}?`);
    if (!ok) return;

    try {
      await this.maintenanceService.deleteMaintenance(item.id);
      await this.loadMaintenances();
      await this.showToast('Mantenimiento eliminado');
    } catch {
      await this.showToast('No se pudo eliminar');
    }
  }

  maintenanceLabel(type: MaintenanceType): string {
    switch (type) {
      case 'OIL':
        return 'Cambio de aceite';
      case 'TIRES':
        return 'Llantas';
      case 'BRAKES':
        return 'Frenos';
      case 'CHAIN':
        return 'Cadena';
      case 'BATTERY':
        return 'Batería';
      case 'OTHER':
        return 'Otro';
      default:
        return type;
    }
  }

  maintenanceStatus(item: Maintenance): string {
    if (!item.nextSuggestedDate) return 'Registrado';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const next = new Date(item.nextSuggestedDate);
    next.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil(
      (next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) return 'Vencido';
    if (diffDays <= 30) return `Próximo (${diffDays} días)`;
    return 'Vigente';
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'top'
    });

    await toast.present();
  }
  goBack() {
    void this.router.navigateByUrl(this.returnTo);
  }
}