import { Maintenance, MaintenanceType } from '@prisma/client';

export type MaintenanceCreateInput = {
  motorcycleId: string;
  type: MaintenanceType;
  date: Date;
  mileageKm: number;
  description: string;
  nextSuggestedDate?: Date | null;
  nextSuggestedMileageKm?: number | null;
  costCop?: string | null;
};

export type MaintenanceUpdateInput = Partial<Omit<MaintenanceCreateInput, 'motorcycleId'>>;

export const MAINTENANCES_REPOSITORY = Symbol('MAINTENANCES_REPOSITORY');

export interface MaintenancesRepository {
  findById(id: string): Promise<Maintenance | null>;
  listByMotorcycleId(motorcycleId: string): Promise<Maintenance[]>;
  create(input: MaintenanceCreateInput): Promise<Maintenance>;
  update(id: string, input: MaintenanceUpdateInput): Promise<Maintenance>;
  delete(id: string): Promise<void>;
}

