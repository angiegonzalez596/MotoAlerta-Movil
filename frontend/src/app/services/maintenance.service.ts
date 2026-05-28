import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Maintenance } from '../models/maintenance';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService {
  constructor(private authService: AuthService) {}

  async listByMotorcycle(motorcycleId: string): Promise<Maintenance[]> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/maintenances`,
      { headers: this.authHeaders() }
    );

    if (!response.ok) throw new Error('No se pudieron cargar los mantenimientos');
    return response.json();
  }

  async createMaintenance(
    motorcycleId: string,
    maintenance: Omit<Maintenance, 'id' | 'motorcycleId'>
  ): Promise<Maintenance> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/maintenances`,
      {
        method: 'POST',
        headers: {
          ...this.authHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(maintenance)
      }
    );

    if (!response.ok) throw new Error('No se pudo guardar el mantenimiento');
    return response.json();
  }
  
  async updateMaintenance(
    id: string,
    maintenance: Partial<Omit<Maintenance, 'id' | 'motorcycleId'>>
  ): Promise<Maintenance> {
    const response = await fetch(
      `${environment.apiBaseUrl}/maintenances/${id}`,
      {
        method: 'PATCH',
        headers: {
          ...this.authHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(maintenance)
      }
    );

    if (!response.ok) throw new Error('No se pudo actualizar el mantenimiento');
    return response.json();
  }

  async deleteMaintenance(id: string): Promise<void> {
    const response = await fetch(
      `${environment.apiBaseUrl}/maintenances/${id}`,
      {
        method: 'DELETE',
        headers: this.authHeaders()
      }
    );

    if (!response.ok) throw new Error('No se pudo eliminar el mantenimiento');
  }


  private authHeaders(): HeadersInit {
    const token = this.authService.backendAccessToken;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}