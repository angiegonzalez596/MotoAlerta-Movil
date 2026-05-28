import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Maintenance } from '@prisma/client';

import { JwtUser } from '../../../shared/auth/current-user.decorator';
import {
  MOTORCYCLES_REPOSITORY,
  MotorcyclesRepository
} from '../../motorcycles/domain/motorcycle.repository';
import {
  MAINTENANCES_REPOSITORY,
  MaintenanceCreateInput,
  MaintenancesRepository,
  MaintenanceUpdateInput
} from '../domain/maintenance.repository';

@Injectable()
export class MaintenancesService {
  constructor(
    @Inject(MAINTENANCES_REPOSITORY)
    private readonly maintenancesRepository: MaintenancesRepository,
    @Inject(MOTORCYCLES_REPOSITORY)
    private readonly motorcyclesRepository: MotorcyclesRepository
  ) {}

  async listForMotorcycleOrThrow(motorcycleId: string, user: JwtUser): Promise<Maintenance[]> {
    await this.assertMotorcycleAccess(motorcycleId, user);
    return this.maintenancesRepository.listByMotorcycleId(motorcycleId);
  }

  async getByIdForUserOrThrow(id: string, user: JwtUser): Promise<Maintenance> {
    const found = await this.maintenancesRepository.findById(id);
    if (!found) throw new NotFoundException('Mantenimiento no encontrado');
    await this.assertMotorcycleAccess(found.motorcycleId, user);
    return found;
  }

  async createForMotorcycleOrThrow(
    motorcycleId: string,
    user: JwtUser,
    input: Omit<MaintenanceCreateInput, 'motorcycleId'>
  ): Promise<Maintenance> {
    await this.assertMotorcycleAccess(motorcycleId, user);
    return this.maintenancesRepository.create({ ...input, motorcycleId });
  }

  async updateForUserOrThrow(
    id: string,
    user: JwtUser,
    input: MaintenanceUpdateInput
  ): Promise<Maintenance> {
    const found = await this.getByIdForUserOrThrow(id, user);
    return this.maintenancesRepository.update(found.id, input);
  }

  async deleteForUserOrThrow(id: string, user: JwtUser): Promise<void> {
    const found = await this.getByIdForUserOrThrow(id, user);
    await this.maintenancesRepository.delete(found.id);
  }

  private async assertMotorcycleAccess(motorcycleId: string, user: JwtUser): Promise<void> {
    const motorcycle = await this.motorcyclesRepository.findById(motorcycleId);
    if (!motorcycle) throw new NotFoundException('Motocicleta no encontrada');
    if (user.role !== 'ADMIN' && motorcycle.userId !== user.sub) throw new ForbiddenException();
  }
}

