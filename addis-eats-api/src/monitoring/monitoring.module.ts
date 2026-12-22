import { Module } from '@nestjs/common';
import { EventLoopService } from './event-loop.service';

@Module({
  providers: [EventLoopService],
})
export class MonitoringModule {}