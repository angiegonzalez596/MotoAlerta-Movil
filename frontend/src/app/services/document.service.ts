import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { BackendDocumentType, VehicleDocument } from '../models/document';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  constructor(private authService: AuthService) {}

  async listByMotorcycle(motorcycleId: string): Promise<VehicleDocument[]> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/documents`,
      { headers: this.authHeaders() }
    );

    if (!response.ok) throw new Error('No se pudieron cargar los documentos');
    return response.json();
  }

  async saveDocument(
    motorcycleId: string,
    type: BackendDocumentType,
    document: {
      issueDate: string;
      expiryDate: string;
      status?: 'ACTIVE' | 'EXPIRED' | 'PENDING';
      fileUrl?: string;
    }
  ): Promise<VehicleDocument> {
    const response = await fetch(
      `${environment.apiBaseUrl}/motorcycles/${motorcycleId}/documents/${type}`,
      {
        method: 'PUT',
        headers: {
          ...this.authHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(document)
      }
    );

    if (!response.ok) throw new Error('No se pudo guardar el documento');
    return response.json();
  }
  
  async deleteDocument(id: string): Promise<void> {
  const response = await fetch(
    `${environment.apiBaseUrl}/documents/${id}`,
    {
      method: 'DELETE',
      headers: this.authHeaders()
    }
  );

  if (!response.ok) {
    throw new Error('No se pudo eliminar el documento');
  }
}

  private authHeaders(): HeadersInit {
    const token = this.authService.backendAccessToken;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}