import { Module } from '@nestjs/common';

import { AlertsService } from './application/alerts.service';
import { AlertsController } from './infrastructure/alerts.controller';
import { AlertsScheduler } from './infrastructure/alerts.scheduler';

@Module({
  controllers: [AlertsController],
  providers: [AlertsService, AlertsScheduler],
  exports: [AlertsService]
})
export class AlertsModule {}

