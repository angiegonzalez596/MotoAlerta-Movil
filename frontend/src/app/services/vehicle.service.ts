import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { Vehicle } from '../models/vehicle';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private readonly cache$ = new BehaviorSubject<Vehicle[]>([]);

  readonly vehicles$: Observable<Vehicle[]> = this.cache$.asObservable();

  constructor(private authService: AuthService) {
    this.authService.user$.subscribe(async (user) => {
      if (!user) {
        this.cache$.next([]);
        return;
      }

      const vehicles = await this.fetchVehicles();
      this.cache$.next(vehicles);
    });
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

  async addVehicle(vehicle: Omit<Vehicle, 'id'>): Promise<Vehicle> {
    const created = await this.requestMotorcycle('POST', '/motorcycles', {
      plate: vehicle.placa,
      brand: vehicle.marca,
      model: vehicle.modelo,
      displacementCcm: 150,
      year: vehicle.anio ?? new Date().getFullYear(),
      mileageKm: 0,
      registrationAt: vehicle.fechaCompra ?? new Date().toISOString()
    });

    await this.reload();
    return created;
  }

  async updateVehicle(id: string, vehicle: Partial<Vehicle>): Promise<Vehicle> {
    const updated = await this.requestMotorcycle('PATCH', `/motorcycles/${id}`, {
      brand: vehicle.marca,
      model: vehicle.modelo,
      year: vehicle.anio,
      registrationAt: vehicle.fechaCompra
    });

    await this.reload();
    return updated;
  }

  async deleteVehicle(id: string): Promise<void> {
    await this.requestMotorcycle('DELETE', `/motorcycles/${id}`);
    await this.reload();
  }

  private async reload(): Promise<void> {
    const vehicles = await this.fetchVehicles();
    this.cache$.next(vehicles);
  }

  private async fetchVehicles(): Promise<Vehicle[]> {
    const response = await fetch(`${environment.apiBaseUrl}/motorcycles`, {
      method: 'GET',
      headers: this.authHeaders()
    });

    if (!response.ok) {
      throw new Error('No se pudieron cargar las motos');
    }

    const data = await response.json();

    const vehicles = await Promise.all(
      data.map(async (item: any) => {
        const vehicle = this.toVehicle(item);

        if (!vehicle.id) {
          return vehicle;
        }

        const [documents, maintenances] = await Promise.all([
          this.fetchDocuments(vehicle.id),
          this.fetchMaintenances(vehicle.id)
        ]);

        return {
          ...vehicle,
          documents,
          maintenances
        };
      })
    );

    return vehicles;
  }

  private async fetchDocuments(motorcycleId: string): Promise<any[]> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/documents`,
      {
        method: 'GET',
        headers: this.authHeaders()
      }
    );

    if (!response.ok) {
      return [];
    }

    return response.json();
  }

  private async fetchMaintenances(motorcycleId: string): Promise<any[]> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/maintenances`,
      {
        method: 'GET',
        headers: this.authHeaders()
      }
    );

    if (!response.ok) {
      return [];
    }

    return response.json();
  }

  private async requestMotorcycle(
    method: 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: Record<string, unknown>
  ): Promise<Vehicle> {
    const response = await fetch(`${environment.apiBaseUrl}${path}`, {
      method,
      headers: {
        ...this.authHeaders(),
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      let message = 'Error al guardar la moto';
      try {
        const errorBody = await response.json();
        if (errorBody?.message) {
          message = Array.isArray(errorBody.message)
            ? errorBody.message.join(', ')
            : errorBody.message;
        }
      } catch {
        // ignore
      }

      throw new Error(message);
    }

    if (method === 'DELETE') {
      return {} as Vehicle;
    }

    const data = await response.json();
    return this.toVehicle(data);
  }

  private authHeaders(): HeadersInit {
    const token = this.authService.backendAccessToken;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private toVehicle(item: any): Vehicle {
    return {
      id: item.id,
      userId: item.userId,
      placa: item.plate,
      marca: item.brand,
      modelo: item.model,
      anio: item.year,
      fechaCompra: item.registrationAt,
      createdAt: item.createdAt,
      documents: item.documents ?? [],
      maintenances: item.maintenances ?? []
    };
  }
}