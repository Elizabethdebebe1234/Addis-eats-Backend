import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MAILER } from "./mailer.constants";
import { ConsoleMailerService } from "./console-mailer.service";
import { SmtpMailerService } from "./smtp-mailer.service";

@Module({
  providers: [
    ConsoleMailerService,
    SmtpMailerService,
    {
      provide: MAILER,
      useFactory: (
        configService: ConfigService,
        smtpMailer: SmtpMailerService,
        consoleMailer: ConsoleMailerService,
      ) => {
        const environment =
          configService.get<string>("NODE_ENV") ?? "development";

        return environment === "production"
          ? smtpMailer
          : consoleMailer;
      },
      inject: [ConfigService, SmtpMailerService, ConsoleMailerService],
    },
  ],
  exports: [MAILER],
})
export class MailerModule {}