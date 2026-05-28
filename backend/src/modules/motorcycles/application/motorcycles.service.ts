import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Motorcycle } from '@prisma/client';

import { JwtUser } from '../../../shared/auth/current-user.decorator';
import {
  MOTORCYCLES_REPOSITORY,
  MotorcycleCreateInput,
  MotorcyclesRepository,
  MotorcycleUpdateInput
} from '../domain/motorcycle.repository';

@Injectable()
export class MotorcyclesService {
  constructor(
    @Inject(MOTORCYCLES_REPOSITORY)
    private readonly motorcyclesRepository: MotorcyclesRepository
  ) {}

  listForUser(user: JwtUser): Promise<Motorcycle[]> {
    return this.motorcyclesRepository.listByUserId(user.sub);
  }

  async getByIdForUserOrThrow(id: string, user: JwtUser): Promise<Motorcycle> {
    const found = await this.motorcyclesRepository.findById(id);
    if (!found) throw new NotFoundException('Motocicleta no encontrada');
    if (user.role !== 'ADMIN' && found.userId !== user.sub) throw new ForbiddenException();
    return found;
  }

  createForUser(user: JwtUser, input: Omit<MotorcycleCreateInput, 'userId'>): Promise<Motorcycle> {
    return this.motorcyclesRepository.create({ ...input, userId: user.sub });
  }

  async updateForUserOrThrow(
    id: string,
    user: JwtUser,
    input: MotorcycleUpdateInput
  ): Promise<Motorcycle> {
    await this.getByIdForUserOrThrow(id, user);
    return this.motorcyclesRepository.update(id, input);
  }

  async deleteForUserOrThrow(id: string, user: JwtUser): Promise<void> {
    await this.getByIdForUserOrThrow(id, user);
    await this.motorcyclesRepository.delete(id);
  }
}

