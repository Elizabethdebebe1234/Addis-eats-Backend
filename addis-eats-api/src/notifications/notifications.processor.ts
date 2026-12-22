import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
} from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    private readonly notificationsService: NotificationsService,
  ) {
    super();
  }

  async process(job: Job): Promise<any> {
    switch (job.name) {
      case 'order-confirmed': {
        this.logger.log(`Processing order confirmation: ${job.id}`);

        await this.notificationsService.sendOrderConfirmation(job.data);

        this.logger.log(`Order confirmation sent: ${job.id}`);

        return { success: true };
      }

      case 'ai-triage': {
        this.logger.log(`AI triage job received: ${job.id}`);
        this.logger.warn(
          'AI triage background processing is not connected yet.',
        );

        return { skipped: true };
      }

      case 'sweep-orphans': {
        this.logger.log(`Orphan cleanup job received: ${job.id}`);
        this.logger.warn(
          'Orphan cleanup is not connected to a safe file-scanning service yet.',
        );

        return { skipped: true };
      }

      default:
        throw new Error(`Unknown job: ${job.name}`);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(
      `Completed: ${job.name}, ID: ${job.id}, attempts: ${job.attemptsMade}`,
    );
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error) {
    this.logger.error(
      `Failed: ${job?.name}, ID: ${job?.id}, error: ${error.message}`,
    );
  }
}