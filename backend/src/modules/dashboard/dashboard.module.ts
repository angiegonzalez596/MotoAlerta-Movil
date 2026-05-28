import { Module } from '@nestjs/common';

import { MotorcyclesModule } from '../motorcycles/motorcycles.module';
import { DashboardService } from './application/dashboard.service';
import { DashboardController } from './infrastructure/dashboard.controller';

@Module({
  imports: [MotorcyclesModule],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule {}

