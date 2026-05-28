import { Injectable } from '@nestjs/common';
import { Maintenance } from '@prisma/client';

import { PrismaService } from '../../../shared/prisma/prisma.service';
import {
  MaintenanceCreateInput,
  MaintenancesRepository,
  MaintenanceUpdateInput
} from '../domain/maintenance.repository';

@Injectable()
export class PrismaMaintenancesRepository implements MaintenancesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<Maintenance | null> {
    return this.prisma.maintenance.findUnique({ where: { id } });
  }

  listByMotorcycleId(motorcycleId: string): Promise<Maintenance[]> {
    return this.prisma.maintenance.findMany({
      where: { motorcycleId },
      orderBy: { date: 'desc' }
    });
  }

  create(input: MaintenanceCreateInput): Promise<Maintenance> {
    return this.prisma.maintenance.create({
      data: {
        motorcycleId: input.motorcycleId,
        type: input.type,
        date: input.date,
        mileageKm: input.mileageKm,
        description: input.description,
        nextSuggestedDate: input.nextSuggestedDate ?? null,
        nextSuggestedMileageKm: input.nextSuggestedMileageKm ?? null,
        costCop: input.costCop ?? null
      }
    });
  }

  update(id: string, input: MaintenanceUpdateInput): Promise<Maintenance> {
    return this.prisma.maintenance.update({
      where: { id },
      data: {
        type: input.type,
        date: input.date,
        mileageKm: input.mileageKm,
        description: input.description,
        nextSuggestedDate: input.nextSuggestedDate ?? undefined,
        nextSuggestedMileageKm: input.nextSuggestedMileageKm ?? undefined,
        costCop: input.costCop ?? undefined
      }
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.maintenance.delete({ where: { id } });
  }
}

