
import type { Order } from "./orders/order.types";

export const seedOrders: Order[] = [
  {
    id: 1,
    customerId: "almaz",
    courierId: "kebede",
    name: "Almaz",
    phone: "0912345678",
    restaurantId: 1,
    area: "Bole",
    status: "PENDING",
    lines: [
      { dishId: 1, name: "Doro Wat", quantity: 1, priceSantim: 24000 },
    ],
    totalSantim: 24000,
    isScheduled: false,
  },
  {
    id: 2,
    customerId: "dawit",
    courierId: "kebede",
    name: "Dawit",
    phone: "0912345679",
    restaurantId: 2,
    area: "Kazanchis",
    status: "PREPARING",
    lines: [
      { dishId: 2, name: "Tibs", quantity: 1, priceSantim: 19500 },
    ],
    totalSantim: 19500,
    isScheduled: false,
  },
  {
    id: 3,
    customerId: "almaz",
    courierId: "kebede",
    name: "Almaz",
    phone: "0912345678",
    restaurantId: 1,
    area: "Bole",
    status: "ON_THE_WAY",
    lines: [
      { dishId: 3, name: "Shiro", quantity: 1, priceSantim: 12000 },
    ],
    totalSantim: 12000,
    isScheduled: false,
  },
  {
    id: 4,
    customerId: "dawit",
    courierId: "kebede",
    name: "Dawit",
    phone: "0912345679",
    restaurantId: 2,
    area: "Kazanchis",
    status: "DELIVERED",
    lines: [
      { dishId: 4, name: "Injera", quantity: 1, priceSantim: 3000 },
    ],
    totalSantim: 3000,
    isScheduled: false,
  },
];
