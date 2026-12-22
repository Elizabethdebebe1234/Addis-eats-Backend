
import { Type } from "class-transformer";

import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  Matches,
} from "class-validator";

import { AREAS } from "../order.types";
import type { Area, OrderStatus } from "../order.types";

export class FindOrdersQuery {
  @IsOptional()
  @IsIn([
    "PENDING",
    "PREPARING",
    "READY",
    "ON_THE_WAY",
    "DELIVERED",
  ])
  status?: OrderStatus;

  @IsOptional()
  @IsIn(AREAS)
  area?: Area;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;

  @IsOptional()
  @IsString()
  @IsIn([
    "id",
    "-id",
    "name",
    "-name",
    "area",
    "-area",
    "status",
    "-status",
    "totalSantim",
    "-totalSantim",
  ])
  sort = "id";

  @IsOptional()
@IsString()
@Matches(
  /^(id|name|phone|restaurantId|area|status|lines|totalSantim|isScheduled|scheduledFor)(,(id|name|phone|restaurantId|area|status|lines|totalSantim|isScheduled|scheduledFor))*$/,
)
fields?: string;
}
