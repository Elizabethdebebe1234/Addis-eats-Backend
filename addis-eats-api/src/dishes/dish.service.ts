
import { Injectable, NotFoundException } from "@nestjs/common";
import { dishSeed } from "./dish.seed";

export interface DishImage {
  imageKey: string;
  thumbnailKey: string;
  imageOriginalName: string;
  imageMimeType: string;
  imageSize: number;
}

export interface Dish {
  id: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
  image?: DishImage;
}

@Injectable()
export class DishesService {
  private readonly dishes: Dish[] = [...dishSeed];

  seed(data: Dish[]): void {
    this.dishes.splice(0, this.dishes.length, ...data);
  }

  findAll(restaurantId?: number): Dish[] {
    if (restaurantId === undefined) {
      return this.dishes;
    }

    return this.dishes.filter(
      (dish) => dish.restaurantId === restaurantId,
    );
  }

  find(id: number): Dish {
    const dish = this.dishes.find((item) => item.id === id);

    if (!dish) {
      throw new NotFoundException(`Dish ${id} not found`);
    }

    return dish;
  }

  create(data: {
    name: string;
    priceSantim: number;
    restaurantId: number;
  }): Dish {
    const newDish: Dish = {
      id: Math.max(0, ...this.dishes.map((dish) => dish.id)) + 1,
      ...data,
    };

    this.dishes.push(newDish);
    return newDish;
  }

  setImage(id: number, image: DishImage): DishImage | undefined {
    const dish = this.find(id);
    const previous = dish.image;
    dish.image = image;
    return previous;
  }
}
