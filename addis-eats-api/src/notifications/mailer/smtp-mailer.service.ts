import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type { MailerService, SendMailInput } from "./mailer.interface";

@Injectable()
export class SmtpMailerService implements MailerService {
  private readonly logger = new Logger(SmtpMailerService.name);
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const port = this.configService.get<number>("SMTP_PORT") ?? 587;

    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: {
        user: this.configService.get<string>("SMTP_USER"),
        pass: this.configService.get<string>("SMTP_PASS"),
      },
    });
  }

  async send(input: SendMailInput): Promise<void> {
    const [name, domain] = input.to.split("@");
    const maskedEmail = domain ? `${name[0]}***@${domain}` : "***";

    await this.transporter.sendMail({
      from: this.configService.get<string>("MAIL_FROM"),
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      messageId: input.idempotencyKey,
    });

    this.logger.log(`Email sent to ${maskedEmail}`);
  }
}