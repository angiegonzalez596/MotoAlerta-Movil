import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { JwtUser } from '../../../shared/auth/current-user.decorator';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { MOTORCYCLES_REPOSITORY, MotorcyclesRepository } from '../../motorcycles/domain/motorcycle.repository';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(MOTORCYCLES_REPOSITORY)
    private readonly motorcyclesRepository: MotorcyclesRepository
  ) {}

  async getMotorcycleDashboard(motorcycleId: string, user: JwtUser) {
    const motorcycle = await this.motorcyclesRepository.findById(motorcycleId);
    if (!motorcycle) throw new NotFoundException('Motocicleta no encontrada');
    if (user.role !== 'ADMIN' && motorcycle.userId !== user.sub) throw new ForbiddenException();

    const now = new Date();
    const until = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [documents, alerts, maintenances] = await Promise.all([
      this.prisma.document.findMany({
        where: { motorcycleId, expiryDate: { gte: now, lte: until } },
        orderBy: { expiryDate: 'asc' }
      }),
      this.prisma.alert.findMany({
        where: { motorcycleId, readAt: null },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.maintenance.findMany({
        where: { motorcycleId },
        orderBy: { date: 'desc' },
        take: 20
      })
    ]);

    return { motorcycle, documents, alerts, maintenances };
  }
}

