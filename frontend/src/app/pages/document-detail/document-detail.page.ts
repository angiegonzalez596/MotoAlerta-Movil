import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { NgClass, NgIf } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner } from '@ionic/angular/standalone';
import { take } from 'rxjs/operators';
import { VehicleService } from '../../services/vehicle.service';
import { AlertService } from '../../services/alert.service';
import { DocumentAlert, DocumentType, Vehicle } from '../../models/vehicle';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIf, NgClass, RouterLink, IonContent, IonSpinner],
  templateUrl: './document-detail.page.html'
})
export class DocumentDetailPage implements OnInit {
  vehicle?: Vehicle;
  alert?: DocumentAlert;
  tipo: DocumentType = 'soat';
  loading = true;

  readonly heroClass: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tip: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vehicleService: VehicleService,
    private alertService: AlertService
  ) {
    const tipo = (this.route.snapshot.paramMap.get('tipo') as DocumentType) || 'soat';
    this.tipo = tipo;
    this.heroClass =
      tipo === 'tecnomecanica' ? 'tax-hero' : tipo === 'aceite' ? 'warranty-hero' : 'soat-hero';
    this.title =
      tipo === 'tecnomecanica'
        ? 'Revisión técnico-mecánica'
        : tipo === 'aceite'
          ? 'Cambio de aceite'
          : 'Seguro Obligatorio';
    this.subtitle =
      tipo === 'soat' ? 'SOAT' : tipo === 'tecnomecanica' ? 'Tecnomecánica' : 'Mantenimiento';
    this.tip =
      tipo === 'soat'
        ? 'El SOAT puede renovarse antes de su vencimiento. Hazlo con tiempo para no quedar desprotegido en vía.'
        : tipo === 'tecnomecanica'
          ? 'La revisión técnico-mecánica es obligatoria según la antigüedad del vehículo. Agenda con anticipación.'
          : 'El cambio de aceite a tiempo prolonga la vida del motor y reduce fallas mecánicas costosas.';
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('vehicleId');
    if (!id) {
      this.loading = false;
      return;
    }

    const cached = this.vehicleService.getVehicleSync(id);
    if (cached) {
      this.applyVehicle(cached);
      this.loading = false;
      return;
    }

    this.vehicleService
      .getVehicle(id)
      .pipe(take(1))
      .subscribe({
        next: (v) => {
          if (v) this.applyVehicle(v);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  private applyVehicle(v: Vehicle) {
    this.vehicle = v;
    this.alert = this.alertService
      .getAlertsForVehicle(v)
      .find((a) => a.tipo === this.tipo);
  }

  estadoText(): string {
    if (!this.alert) return '—';
    if (this.alert.nivel === 'ok') return 'Vigente';
    if (this.alert.nivel === 'warning') return 'Próximo a vencer';
    return 'Vencido';
  }

  estadoClass(): string {
    if (!this.alert) return '';
    return this.alertService.uiStatus(this.alert.nivel);
  }

  countdown(): string {
    if (!this.alert) return '—';
    if (this.alert.diasRestantes < 0) return 'Vencido';
    return `${this.alert.diasRestantes}d`;
  }

  formatDate(fecha?: string): string {
    if (!fecha) return '—';
    return this.alertService.formatDate(fecha);
  }

  goBack() {
    void this.router.navigate(['/tabs/home']);
  }
}
