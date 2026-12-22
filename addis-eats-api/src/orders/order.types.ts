
// src/orders/order.types.ts

export const AREAS = [
  "Bole",
  "Kazanchis",
  "Piassa",
  "Megenagna",
] as const;

export type Area = (typeof AREAS)[number];

export type OrderStatus =
  | "PENDING"
  | "PREPARING"
  | "READY"
  | "ON_THE_WAY"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderLine {
  dishId: number;
  name: string;
  quantity: number;
  priceSantim: number;
}

export interface Order {
  id: number;
  customerId: string;
  courierId?: string;
  name: string;
  phone: string;
  restaurantId: number;
  area: Area;
  status: OrderStatus;
  lines: OrderLine[];
  totalSantim: number;
  isScheduled: boolean;
  scheduledFor?: Date;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
