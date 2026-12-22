
import { Module } from "@nestjs/common";

import { UploadsController } from "./uploads.controller";
import { UploadsService } from "./uploads.service";

import { StorageModule } from "../storage/storage.module";
import { RestaurantsModule } from "../restaurants/restaurants.module";
import { DishesModule } from "../dishes/dishes.module";

@Module({
  imports: [
    StorageModule,
    RestaurantsModule,
    DishesModule,
  ],
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
