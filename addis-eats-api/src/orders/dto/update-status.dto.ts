import { IsIn } from "class-validator";
import type { OrderStatus } from "../order.types";

export class UpdateStatusDto {
  @IsIn(["PENDING", "PREPARING", "READY", "ON_THE_WAY", "DELIVERED"])
  status: OrderStatus;
}