
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class MaintenanceService {
  private readonly logger = new Logger(MaintenanceService.name);

  @Cron(CronExpression.EVERY_WEEK, {
    timeZone: 'Africa/Addis_Ababa',
  })
  async sweepOrphans() {
    this.logger.log('Starting weekly orphan file cleanup');

    // TODO: Connect the actual Day 64 cleanup service.

    this.logger.log('Weekly orphan file cleanup finished');
  }
}
