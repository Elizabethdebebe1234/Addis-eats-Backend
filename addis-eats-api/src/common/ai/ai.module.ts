import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AI_SERVICE } from "./ai.constants";
import { FakeAiService } from "./fake-ai.service";
import { OpenAiService } from "./openai.service";

@Module({
  providers: [
    FakeAiService,
    OpenAiService,
    {
      provide: AI_SERVICE,
      useFactory: (
        configService: ConfigService,
        fakeAiService: FakeAiService,
        openAiService: OpenAiService,
      ) => {
        const apiKey = configService.get<string>("OPENAI_API_KEY");

        return apiKey?.trim() ? openAiService : fakeAiService;
      },
      inject: [ConfigService, FakeAiService, OpenAiService],
    },
  ],
  exports: [AI_SERVICE],
})
export class AiModule {}