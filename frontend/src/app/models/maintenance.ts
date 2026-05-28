export type MaintenanceType =
  | 'OIL'
  | 'TIRES'
  | 'BRAKES'
  | 'CHAIN'
  | 'BATTERY'
  | 'OTHER';

export interface Maintenance {
  id?: string;
  motorcycleId: string;
  type: MaintenanceType;
  date: string;
  mileageKm: number;
  description: string;
  nextSuggestedDate?: string;
  nextSuggestedMileageKm?: number;
  costCop?: number;
}