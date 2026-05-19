import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonContent, IonSpinner } from '@ionic/angular/standalone';
import { map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { VehicleService } from '../../services/vehicle.service';
import { AlertService } from '../../services/alert.service';
import { AlertasViewModel } from '../../models/alertas.vm';

@Component({
  selector: 'app-alertas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, NgIf, NgFor, RouterLink, IonContent, IonSpinner],
  templateUrl: './alertas.page.html'
})
export class AlertasPage {
  readonly vm$: Observable<AlertasViewModel>;

  constructor(
    private vehicleService: VehicleService,
    private alertService: AlertService
  ) {
    const cached = this.vehicleService.getCachedVehicles();
    this.vm$ = this.vehicleService.vehicles$.pipe(
      map((vehicles) =>
        this.alertService.buildAlertasViewModel(vehicles, false)
      ),
      startWith(
        this.alertService.buildAlertasViewModel(
          cached,
          !this.vehicleService.hasCachedData()
        )
      )
    );
  }
}
