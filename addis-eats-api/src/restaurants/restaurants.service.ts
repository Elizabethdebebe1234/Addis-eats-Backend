
import { Injectable, NotFoundException } from "@nestjs/common";
import { restaurantSeed } from "./restaurant.seed";

export interface RestaurantImage {
  imageKey: string;
  thumbnailKey: string;
  imageOriginalName: string;
  imageMimeType: string;
  imageSize: number;
}

export interface Restaurant {
  id: number;
  name: string;
  isOpen: boolean;
  image?: RestaurantImage;
}

@Injectable()
export class RestaurantsService {
  private readonly restaurants: Restaurant[] = [...restaurantSeed];

  seed(data: Restaurant[]): void {
    this.restaurants.splice(0, this.restaurants.length, ...data);
  }

  find(id: number) {
    const restaurant = this.restaurants.find((item) => item.id === id);
    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${id} not found`);
    }
    return restaurant;
  }

  findAll(isOpen?: string) {
    if (isOpen === "true") {
      return this.restaurants.filter((item) => item.isOpen);
    }
    if (isOpen === "false") {
      return this.restaurants.filter((item) => !item.isOpen);
    }
    return this.restaurants;
  }

  findOpen() {
    return this.restaurants.filter((item) => item.isOpen);
  }

  setImage(id: number, image: RestaurantImage) {
    const restaurant = this.find(id);
    const previous = restaurant.image;
    restaurant.image = image;
    return previous;
  }
}
