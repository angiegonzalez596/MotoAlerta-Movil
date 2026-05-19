import { Module } from '@nestjs/common';

import { MotorcyclesService } from './application/motorcycles.service';
import { MOTORCYCLES_REPOSITORY } from './domain/motorcycle.repository';
import { MotorcyclesController } from './infrastructure/motorcycles.controller';
import { PrismaMotorcyclesRepository } from './infrastructure/prisma-motorcycles.repository';

@Module({
  controllers: [MotorcyclesController],
  providers: [
    MotorcyclesService,
    { provide: MOTORCYCLES_REPOSITORY, useClass: PrismaMotorcyclesRepository }
  ],
  exports: [MOTORCYCLES_REPOSITORY, MotorcyclesService]
})
export class MotorcyclesModule {}

