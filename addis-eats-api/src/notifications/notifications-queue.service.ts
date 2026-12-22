import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

interface OrderConfirmationData {
  id: number;
  name: string;
  area: string;
  totalSantim: number;
  customerEmail: string;
}

@Injectable()
export class NotificationsQueueService {
  constructor(
    @InjectQueue('notifications')
    private readonly queue: Queue,
  ) {}

  async queueOrderConfirmation(order: OrderConfirmationData) {
    return this.queue.add(
      'order-confirmed',
      order,
      {
        jobId: `order-confirmed-${order.id}`,
      },
    );
  }

  async queueTriage(messageId: number) {
    return this.queue.add(
      'ai-triage',
      { messageId },
      {
        jobId: `ai-triage-${messageId}`,
      },
    );
  }
}