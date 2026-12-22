
import { Module } from '@nestjs/common';
import { AiModule } from '../common/ai/ai.module';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';

@Module({
  imports: [AiModule],
  controllers: [SupportController],
  providers: [SupportService],
  exports: [SupportService],
})
export class SupportModule {}
