
import { Injectable, NotFoundException } from "@nestjs/common";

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
  private readonly dishes: Dish[] = [
    { id: 1, restaurantId: 1, name: "Doro Wat", priceSantim: 12000 },
    { id: 2, restaurantId: 1, name: "Injera", priceSantim: 3000 },
    { id: 3, restaurantId: 1, name: "Tibs", priceSantim: 18000 },
    { id: 4, restaurantId: 3, name: "Shiro", priceSantim: 8000 },
    { id: 5, restaurantId: 3, name: "Injera", priceSantim: 2000 },
    { id: 6, restaurantId: 2, name: "Tibs", priceSantim: 18000 },
  ];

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
