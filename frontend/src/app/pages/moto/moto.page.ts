import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner } from '@ionic/angular/standalone';
import { map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { VehicleService } from '../../services/vehicle.service';
import { AlertService } from '../../services/alert.service';
import { Vehicle } from '../../models/vehicle';

interface MotoViewModel {
  loading: boolean;
  vehicles: Vehicle[];
}

@Component({
  selector: 'app-moto',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, NgIf, NgFor, RouterLink, IonContent, IonSpinner],
  templateUrl: './moto.page.html'
})
export class MotoPage {
  readonly vm$: Observable<MotoViewModel>;

  constructor(
    private vehicleService: VehicleService,
    private alertService: AlertService,
    private router: Router
  ) {
    const cached = this.vehicleService.getCachedVehicles();
    this.vm$ = this.vehicleService.vehicles$.pipe(
      map((list) => ({ loading: false, vehicles: list })),
      startWith({
        loading: !this.vehicleService.hasCachedData(),
        vehicles: cached
      })
    );
  }

  formatDate(fecha?: string): string {
    if (!fecha) return '—';
    return this.alertService.formatDate(fecha);
  }

  edit(vehicle?: Vehicle) {
    if (vehicle?.id) {
      void this.router.navigate(['/vehicle', vehicle.id]);
    } else {
      void this.router.navigate(['/vehicle/new']);
    }
  }
  openVehicle(vehicle: Vehicle) {
    void this.router.navigate(['/vehicle', vehicle.id]);
  }
}