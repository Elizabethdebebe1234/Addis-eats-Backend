
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { NotificationsProcessor } from './notifications.processor';
import { NotificationsQueueService } from './notifications-queue.service';
import { NotificationsService } from './notifications.service';
import { MailerModule } from './mailer/mailer.module';

@Module({
  imports: [
    MailerModule,
    BullModule.registerQueue({
      name: 'notifications',
      defaultJobOptions: {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 1000,
        removeOnFail: false,
      },
    }),
  ],
  providers: [
    NotificationsService,
    NotificationsQueueService,
    NotificationsProcessor,
  ],
  exports: [NotificationsService, NotificationsQueueService],
})
export class NotificationsModule {}
