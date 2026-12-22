
import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { RestaurantsService } from "./restaurants.service";
import { Public } from "../common/decorators/public.decorator";

@Public()
@Controller("restaurants")
export class RestaurantsController {
  constructor(private readonly service: RestaurantsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

 

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.find(id);
  }

  
}
