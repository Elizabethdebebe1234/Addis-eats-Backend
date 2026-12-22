
import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { monitorEventLoopDelay } from 'node:perf_hooks';

@Injectable()
export class EventLoopService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventLoopService.name);

  private readonly histogram = monitorEventLoopDelay({
    resolution: 20,
  });

  private timer: NodeJS.Timeout;

  onModuleInit() {
    this.histogram.enable();

    this.timer = setInterval(() => {
      this.logger.log({
        loopMeanMs: +(this.histogram.mean / 1e6).toFixed(1),
        loopP99Ms: +(this.histogram.percentile(99) / 1e6).toFixed(1),
      });

      this.histogram.reset();
    }, 10000);
  }

  onModuleDestroy() {
    clearInterval(this.timer);
    this.histogram.disable();
  }
}
