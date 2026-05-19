import { Injectable } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  query,
  updateDoc,
  where
} from '@angular/fire/firestore';
import { BehaviorSubject, Observable, of } from 'rxjs';
import {
  distinctUntilChanged,
  map,
  shareReplay,
  switchMap,
  tap
} from 'rxjs/operators';
import { Vehicle } from '../models/vehicle';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  /** Una sola suscripción Firestore compartida por toda la app. */
  readonly vehicles$: Observable<Vehicle[]>;

  private readonly cache$ = new BehaviorSubject<Vehicle[]>([]);

  constructor(
    private firestore: Firestore,
    private authService: AuthService
  ) {
    this.vehicles$ = this.authService.user$.pipe(
      distinctUntilChanged((a, b) => a?.uid === b?.uid),
      switchMap((user) => {
        if (!user) {
          this.cache$.next([]);
          return of([]);
        }
        const ref = collection(this.firestore, 'vehicles');
        const q = query(ref, where('userId', '==', user.uid));
        return collectionData(q, { idField: 'id' }) as Observable<Vehicle[]>;
      }),
      map((list) => list ?? []),
      tap((list) => this.cache$.next(list)),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.vehicles$.subscribe();
  }

  getVehicles(): Observable<Vehicle[]> {
    return this.vehicles$;
  }

  getCachedVehicles(): Vehicle[] {
    return this.cache$.value;
  }

  hasCachedData(): boolean {
    return this.cache$.value.length > 0;
  }

  getVehicle(id: string): Observable<Vehicle | undefined> {
    return this.vehicles$.pipe(
      map((vehicles) => vehicles.find((v) => v.id === id))
    );
  }

  getVehicleSync(id: string): Vehicle | undefined {
    return this.cache$.value.find((v) => v.id === id);
  }

  addVehicle(vehicle: Omit<Vehicle, 'id'>) {
    const ref = collection(this.firestore, 'vehicles');
    return addDoc(ref, {
      ...vehicle,
      createdAt: new Date().toISOString()
    });
  }

  updateVehicle(id: string, vehicle: Partial<Vehicle>) {
    const ref = doc(this.firestore, `vehicles/${id}`);
    return updateDoc(ref, vehicle);
  }

  deleteVehicle(id: string) {
    const ref = doc(this.firestore, `vehicles/${id}`);
    return deleteDoc(ref);
  }
}
