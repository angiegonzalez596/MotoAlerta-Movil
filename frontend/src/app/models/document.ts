export type BackendDocumentType = 'SOAT' | 'TECHNOMECHANICAL' | 'TAX' | 'LICENSE';

export interface VehicleDocument {
  id?: string;
  motorcycleId: string;
  type: BackendDocumentType;
  issueDate: string;
  expiryDate: string;
  status?: 'ACTIVE' | 'EXPIRED' | 'PENDING';
  fileUrl?: string;
}