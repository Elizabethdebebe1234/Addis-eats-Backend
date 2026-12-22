
import { Controller, Get } from '@nestjs/common';

@Controller('block')
export class BlockController {
  @Get()
  blockEventLoop() {
    const end = Date.now() + 3000;

    while (Date.now() < end) {
      // Deliberately block JavaScript.
    }

    return {
      message: 'Blocking operation completed',
      duration: '3 seconds',
    };
  }
}
