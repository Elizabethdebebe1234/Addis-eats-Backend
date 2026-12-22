import type { Area } from "../order.types";
declare class CreateDishDto {
    name: string;
    priceSantim: number;
}
export declare class CreateOrderDto {
    customer: string;
    area: Area;
    totalSantim: number;
    phone?: string;
    dishes: CreateDishDto[];
}
export {};
