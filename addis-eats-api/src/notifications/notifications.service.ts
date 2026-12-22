
import { Inject, Injectable, Logger } from '@nestjs/common';
import { MAILER } from './mailer/mailer.constants';
import type { MailerService } from './mailer/mailer.interface';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly sentKeys = new Set<string>();

  constructor(
    @Inject(MAILER)
    private readonly mailer: MailerService,
  ) {}

  async sendOrderConfirmation(order: any): Promise<void> {
    const email = order.customerEmail ?? order.owner?.email;

    if (!email) {
      this.logger.warn(`No customer email for order ${order.id}`);
      return;
    }

    const idempotencyKey = `order-confirmed:${order.id}`;

    if (this.sentKeys.has(idempotencyKey)) {
      this.logger.warn(
        `Duplicate confirmation skipped for order ${order.id}`,
      );
      return;
    }

    const subject = `Order confirmation #${order.id}`;

    const html = `
      <h2>Order confirmed!</h2>
      <p>Hello ${order.name ?? 'Customer'},</p>
      <p>Your order #${order.id} has been received.</p>
      <p>Total: ETB ${((order.totalSantim ?? 0) / 100).toFixed(2)}</p>
      <p>Area: ${order.area ?? 'N/A'}</p>
      <p>Thank you for ordering with Addis Eats!</p>
    `;

    const text = [
      'Order confirmed!',
      `Hello ${order.name ?? 'Customer'}`,
      `Order: ${order.id}`,
      `Total: ETB ${((order.totalSantim ?? 0) / 100).toFixed(2)}`,
      `Area: ${order.area ?? 'N/A'}`,
    ].join('\n');

    await this.mailer.send({
      to: email,
      subject,
      html,
      text,
      idempotencyKey,
    });

    this.sentKeys.add(idempotencyKey);
  }
}
