import { Injectable, Logger } from '@nestjs/common';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MailerService, SendMailInput } from './mailer.interface';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger(ConsoleMailerService.name);

  async send(input: SendMailInput): Promise<void> {
    const [name, domain] = input.to.split('@');
    const maskedEmail = domain
      ? `${name?.[0] ?? '*'}***@${domain}`
      : '***';

    const directory = join(process.cwd(), 'tmp', 'mail');
    mkdirSync(directory, { recursive: true });

    const filePath = join(directory, `${Date.now()}.html`);
    writeFileSync(filePath, input.html, 'utf8');

    this.logger.log(`Email to ${maskedEmail} | Subject: ${input.subject}`);
    this.logger.log(`Email HTML saved: ${filePath}`);
  }
}
