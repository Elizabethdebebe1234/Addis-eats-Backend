import type { Restaurant } from "./restaurant.types";
export interface RestaurantRepository {
    all(): Restaurant[];
    byId(id: number): Restaurant | undefined;
    save(restaurant: Restaurant): Restaurant;
}
export declare class InMemoryRestaurantRepository implements RestaurantRepository {
    private restaurants;
    constructor(initialRestaurants?: Restaurant[]);
    all(): Restaurant[];
    byId(id: number): Restaurant | undefined;
    save(restaurant: Restaurant): Restaurant;
}
