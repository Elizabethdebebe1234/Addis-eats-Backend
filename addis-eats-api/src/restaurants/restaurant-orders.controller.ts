import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { OrderService } from "../orders/orders.service";
import { RestaurantsService } from "./restaurants.service";

@Controller("restaurants")
export class RestaurantOrdersController {
  constructor(
    private readonly restaurants: RestaurantsService,
    private readonly orders: OrderService,
  ) {}

  @Get(":id/orders")
  findOrders(@Param("id", ParseIntPipe) id: number) {
    this.restaurants.find(id);
    return this.orders.findByRestaurant(id);
  }
}