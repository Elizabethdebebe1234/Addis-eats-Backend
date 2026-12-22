
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';

import { SupportService } from './support.service';
import { CreateSupportMessageDto } from './dto/create-support-message.dto';

@Controller('support-messages')
export class SupportController {
  constructor(
    private readonly supportService: SupportService,
  ) {}

  @Post()
  @Version('1')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateSupportMessageDto) {
    const result = await this.supportService.triage(dto.message);

    return {
      message: 'Support message classified successfully',
      category: result.category,
      urgency: result.urgency,
    };
  }
}
