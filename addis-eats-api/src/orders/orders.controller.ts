import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders-query.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { OrderService } from './orders.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CheckPolicy } from './check-policy.decorator';
import { OrderPolicyGuard } from './order-policy.guard';
import type { AuthUser } from './order-policy';

type AuthRequest = Request & { user: AuthUser };

@Controller('orders')
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @Roles('customer', 'courier', 'staff')
  findAll(
    @Query() query: FindOrdersQuery,
    @Req() req: AuthRequest,
  ) {
    if (
      req.user.roles.includes('staff') ||
      req.user.roles.includes('courier')
    ) {
      return this.orderService.findAll(query);
    }

    return this.orderService.findAll(query, req.user.id);
  }

  @Patch(':id/status')
  @Roles('courier', 'staff')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('updateStatus')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.orderService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @Roles('customer', 'staff')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    this.orderService.remove(id);
  }

  @Get(':id')
  @Roles('customer', 'courier', 'staff')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.find(id);
  }

  @Post()
  @Roles('customer')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateOrderDto,
    @Req() req: AuthRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const order = await this.orderService.create(dto, req.user.id);

    response.setHeader('Location', `/api/v1/orders/${order.id}`);

    return order;
  }
}