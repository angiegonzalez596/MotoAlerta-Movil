import { Injectable } from '@nestjs/common';
import { Motorcycle } from '@prisma/client';

import { PrismaService } from '../../../shared/prisma/prisma.service';
import {
  MotorcycleCreateInput,
  MotorcyclesRepository,
  MotorcycleUpdateInput
} from '../domain/motorcycle.repository';

@Injectable()
export class PrismaMotorcyclesRepository implements MotorcyclesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<Motorcycle | null> {
    return this.prisma.motorcycle.findUnique({ where: { id } });
  }

  listByUserId(userId: string): Promise<Motorcycle[]> {
    return this.prisma.motorcycle.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  create(input: MotorcycleCreateInput): Promise<Motorcycle> {
    return this.prisma.motorcycle.create({
      data: {
        userId: input.userId,
        plate: input.plate,
        brand: input.brand,
        model: input.model,
        displacementCcm: input.displacementCcm,
        year: input.year,
        mileageKm: input.mileageKm,
        registrationAt: input.registrationAt
      }
    });
  }

  update(id: string, input: MotorcycleUpdateInput): Promise<Motorcycle> {
    return this.prisma.motorcycle.update({ where: { id }, data: input });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.motorcycle.delete({ where: { id } });
  }
}

