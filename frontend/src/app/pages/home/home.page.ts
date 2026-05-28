import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonRefresher, IonRefresherContent, IonSpinner } from '@ionic/angular/standalone';
import { map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { VehicleService } from '../../services/vehicle.service';
import { AlertService } from '../../services/alert.service';
import { DocumentType, Vehicle } from '../../models/vehicle';
import { HomeViewModel } from '../../models/home.vm';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    NgIf,
    NgFor,
    NgClass,
    RouterLink,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSpinner
  ],
  templateUrl: './home.page.html'
})
export class HomePage {
  readonly greeting = this.alertService.greeting();
  readonly userName: string;
  readonly avatarLetter: string;

  readonly vm$: Observable<HomeViewModel>;

  constructor(
    private authService: AuthService,
    private vehicleService: VehicleService,
    private alertService: AlertService,
    private router: Router
  ) {
    const user = this.authService.currentUser;
    this.userName = user?.email?.split('@')[0] ?? 'Motociclista';
    this.avatarLetter = this.userName.charAt(0).toUpperCase();

    this.authService.user$.subscribe((u) => {
      const name = u?.fullName ?? u?.email?.split('@')[0] ?? 'Motociclista';
      (this as any).userName = name;
      (this as any).avatarLetter = name.charAt(0).toUpperCase();
    });

    const cached = this.vehicleService.getCachedVehicles();
    this.vm$ = this.vehicleService.vehicles$.pipe(
      map((vehicles) =>
        this.alertService.buildHomeViewModel(vehicles, false)
      ),
      startWith(
        this.alertService.buildHomeViewModel(
          cached,
          !this.vehicleService.hasCachedData()
        )
      )
    );
  }

  handleRefresh(event: CustomEvent) {
    (event.target as HTMLIonRefresherElement).complete();
  }

  openDetail(vehicle: Vehicle, tipo: DocumentType) {
    void this.router.navigate(['/tabs/document', vehicle.id, tipo]);
  }

  goProfile() {
    void this.router.navigate(['/tabs/profile']);
  }

  formatDate(fecha: string): string {
    return this.alertService.formatDate(fecha);
  }
  openTimeline(item: any) {
    if (!item.vehicle?.id) return;

    if (item.category === 'document') {
      void this.router.navigate(
        ['/vehicle', item.vehicle.id, 'documents'],
        { queryParams: { returnTo: '/tabs/home' } }
      );
      return;
    }

    void this.router.navigate(
      ['/vehicle', item.vehicle.id, 'maintenances'],
      { queryParams: { returnTo: '/tabs/home' } }
    );
  }
}
