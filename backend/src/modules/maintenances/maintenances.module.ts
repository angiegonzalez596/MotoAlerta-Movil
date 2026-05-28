import { Module } from '@nestjs/common';

import { MotorcyclesModule } from '../motorcycles/motorcycles.module';
import { MaintenancesService } from './application/maintenances.service';
import { MAINTENANCES_REPOSITORY } from './domain/maintenance.repository';
import { MaintenancesController } from './infrastructure/maintenances.controller';
import { PrismaMaintenancesRepository } from './infrastructure/prisma-maintenances.repository';

@Module({
  imports: [MotorcyclesModule],
  controllers: [MaintenancesController],
  providers: [
    MaintenancesService,
    { provide: MAINTENANCES_REPOSITORY, useClass: PrismaMaintenancesRepository }
  ],
  exports: [MAINTENANCES_REPOSITORY, MaintenancesService]
})
export class MaintenancesModule {}

