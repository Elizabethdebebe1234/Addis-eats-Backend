import { Type } from "class-transformer";

import {
  IsArray,
  IsBoolean,
  IsDate,
  IsIn,
  IsInt,
  IsString,
  Length,
  Min,
  Validate,
  ValidateNested,
  ValidateIf,
} from "class-validator";

import type { Area } from "../order.types";

import { IsTeleBirrNumber } from "../../common/validators/is-telebirr-number.validator";
import { ScheduledNeedsTime } from "../../common/validators/scheduled-needs-time.constraint";

export class OrderLineDto {
  @IsInt()
  @Min(1)
  dishId!: number;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CreateOrderDto {
  @IsString()
  @Length(2, 80)
  customer!: string;

  @IsIn(["Bole", "Kazanchis", "Piassa", "Megenagna"])
  area!: Area;

  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsTeleBirrNumber()
  phone!: string;

  @IsBoolean()
  isScheduled!: boolean;

  @ValidateIf((order: CreateOrderDto) => order.isScheduled)
  @Type(() => Date)
  @IsDate()
  @Validate(ScheduledNeedsTime)
  scheduledFor?: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  lines!: OrderLineDto[];
}