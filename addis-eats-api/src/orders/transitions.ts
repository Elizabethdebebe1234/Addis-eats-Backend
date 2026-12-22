
import type { OrderStatus } from "./order.types";

type Role =
  | "customer"
  | "restaurant"
  | "courier"
  | "staff";

type Transition = {
  to: OrderStatus;
  roles: Role[];
};

export const TRANSITIONS: Record<
  OrderStatus,
  Transition[]
> = {
  PENDING: [
    { to: "PREPARING", roles: ["restaurant"] },
    {
      to: "CANCELLED",
      roles: ["customer", "restaurant"],
    },
  ],

  PREPARING: [
    { to: "READY", roles: ["restaurant"] },
    { to: "CANCELLED", roles: ["restaurant"] },
  ],

  READY: [
    { to: "ON_THE_WAY", roles: ["courier"] },
    { to: "CANCELLED", roles: ["restaurant"] },
  ],

  ON_THE_WAY: [
    { to: "DELIVERED", roles: ["courier"] },
  ],

  DELIVERED: [],

  CANCELLED: [],
};
