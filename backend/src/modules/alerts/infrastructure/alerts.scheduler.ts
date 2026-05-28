import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { AlertsService } from '../application/alerts.service';

@Injectable()
export class AlertsScheduler {
  constructor(private readonly alertsService: AlertsService) {}

  @Cron('0 8 * * *', { timeZone: 'America/Bogota' })
  async runDaily() {
    await this.alertsService.generateDailyAlerts();
  }
}

