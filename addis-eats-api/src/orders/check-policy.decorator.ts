import { SetMetadata } from "@nestjs/common";
import type { OrderAction } from "./order-policy";

export const CHECK_POLICY_KEY = "check_policy";

export const CheckPolicy = (action: OrderAction) =>
  SetMetadata(CHECK_POLICY_KEY, action);