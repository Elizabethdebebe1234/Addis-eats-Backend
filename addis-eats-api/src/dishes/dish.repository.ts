import type { Dish } from "./dish.types";
export interface DishRepository {
    all(): Dish[];
    byId(id: number): Dish | undefined;
    byRestaurantId(restaurantId: number): Dish[];
    save(dish: Dish): Dish;
}
export declare class InMemoryDishRepository implements DishRepository {
    private dishes;
    constructor(initialDishes?: Dish[]);
    all(): Dish[];
    byId(id: number): Dish | undefined;
    byRestaurantId(restaurantId: number): Dish[];
    save(dish: Dish): Dish;
}
