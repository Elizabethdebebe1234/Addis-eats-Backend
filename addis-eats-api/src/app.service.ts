
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getApiInfo() {
    return {
      name: 'Addis Eats API',
      description:
        'API for browsing restaurants and dishes, placing food orders, and tracking deliveries.',
      version: '1.0',
      status: 'Running',
    };
  }
}
