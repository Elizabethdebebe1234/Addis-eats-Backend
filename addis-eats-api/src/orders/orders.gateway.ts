
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WsException,
} from "@nestjs/websockets";
import { OnEvent } from "@nestjs/event-emitter";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { Server, Socket } from "socket.io";

import { OrderService } from "./orders.service";
import { OrderPolicy } from "./order-policy";
import type { AuthUser } from "./order-policy";

@WebSocketGateway({
  namespace: "/orders",
  cors: {
    origin: true,
    credentials: true,
  },
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private server!: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly orderService: OrderService,
    private readonly orderPolicy: OrderPolicy,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers.authorization?.replace(
          /^Bearer\s+/i,
          "",
        );

      if (!token) {
        throw new Error("Missing token");
      }

      const secret = this.configService.getOrThrow<string>(
        "JWT_ACCESS_SECRET",
      );

      const payload = await this.jwtService.verifyAsync(token, {
        secret,
        algorithms: ["HS256"],
      });

      const userId = String(
        payload.sub ?? payload.userId ?? payload.id ?? "",
      );

      if (!userId) {
        throw new Error("Invalid user ID");
      }

      const roles = Array.isArray(payload.roles)
        ? payload.roles
        : payload.role
          ? [payload.role]
          : [];

      const user: AuthUser = {
        id: userId,
        email: payload.email ?? "",
        roles,
      };

      client.data.user = user;

      await client.join(`user:${userId}`);

      const restaurantId =
        payload.restaurantId ?? payload.restaurant?.id;

      const isRestaurant = roles.some(
        (role: string) => role.toLowerCase() === "restaurant",
      );

      if (isRestaurant && restaurantId != null) {
        await client.join(`restaurant:${restaurantId}`);
      }

      // Tell the client authentication has actually finished.
      client.emit("authenticated", { userId });

      this.logger.log(`Connected and authenticated user ${userId}`);
    } catch (error) {
  this.logger.error(
    `Rejected socket ${client.id}: ${
      error instanceof Error ? error.message : String(error)
    }`,
  );
  client.disconnect(true);
}
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Disconnected socket ${client.id}`);
  }

 
  @SubscribeMessage("watchOrder")
  async watchOrder(
    @MessageBody() data: { orderId: number },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const orderId = Number(data?.orderId);
      const user = client.data.user as AuthUser | undefined;

      this.logger.log(
        `watchOrder received: orderId=${orderId}, user=${JSON.stringify(user)}`,
      );

      if (!user) {
        throw new WsException("Unauthorized");
      }

      if (!Number.isInteger(orderId) || orderId <= 0) {
        throw new WsException("Invalid order ID");
      }

      const order = this.orderService.find(orderId);

      this.logger.log(
        `Order found: ${JSON.stringify({
          id: order.id,
          customerId: order.customerId,
          courierId: order.courierId,
          status: order.status,
        })}`,
      );

      const allowed = this.orderPolicy.can(user, "read", order);

      this.logger.log(`Order permission result: ${allowed}`);

      if (!allowed) {
        throw new WsException("Not found");
      }

      await client.join(`order:${orderId}`);

      return {
        success: true,
        message: "Joined order room",
        orderId,
        status: order.status,
      };
    } catch (error) {
      if (error instanceof WsException) {
        throw error;
      }

      this.logger.error(
        "watchOrder failed",
        error instanceof Error ? error.stack : String(error),
      );

      throw new WsException("Internal server error");
    }
  }


  @OnEvent("order.status.changed")
  handleOrderStatusChanged(event: {
    orderId: number;
    from: string;
    to: string;
    customerId: string;
  }) {
    this.server.to(`order:${event.orderId}`).emit("order.status", {
      orderId: event.orderId,
      from: event.from,
      status: event.to,
      customerId: event.customerId,
      at: new Date().toISOString(),
    });
  }
}
