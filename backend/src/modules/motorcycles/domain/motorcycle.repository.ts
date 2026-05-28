import { Motorcycle } from '@prisma/client';

export type MotorcycleCreateInput = {
  userId: string;
  plate: string;
  brand: string;
  model: string;
  displacementCcm: number;
  year: number;
  mileageKm: number;
  registrationAt: Date;
};

export type MotorcycleUpdateInput = Partial<Omit<MotorcycleCreateInput, 'userId'>> & {
  mileageKm?: number;
};

export const MOTORCYCLES_REPOSITORY = Symbol('MOTORCYCLES_REPOSITORY');

export interface MotorcyclesRepository {
  findById(id: string): Promise<Motorcycle | null>;
  listByUserId(userId: string): Promise<Motorcycle[]>;
  create(input: MotorcycleCreateInput): Promise<Motorcycle>;
  update(id: string, input: MotorcycleUpdateInput): Promise<Motorcycle>;
  delete(id: string): Promise<void>;
}

