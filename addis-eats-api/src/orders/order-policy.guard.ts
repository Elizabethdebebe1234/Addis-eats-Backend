
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,

} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { OrderService } from "./orders.service";
import { OrderPolicy } from "./order-policy";
import { CHECK_POLICY_KEY } from "./check-policy.decorator";
import type { OrderAction, AuthUser } from "./order-policy";
import type { Order } from "./order.types";

@Injectable()
export class OrderPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly orderService: OrderService,
    private readonly policy: OrderPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.getAllAndOverride<OrderAction>(
      CHECK_POLICY_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!action) return true;

    const req = context.switchToHttp().getRequest<{
      params: { id: string };
      user: AuthUser;
      order?: Order;
    }>();

    // Load once, then keep the order on the request.
    const order = this.orderService.find(Number(req.params.id));
    req.order = order;

    if (!this.policy.can(req.user, action, order)) {
  if (action === "read") {
    throw new NotFoundException("Order not found");
  }

  throw new ForbiddenException();
}

    return true;
  }
}
