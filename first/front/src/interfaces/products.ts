import type {Variant} from "./variants.ts";


export interface Product {
    id: number;
    name: string;
    manufacturer_name: string;
    composition: string;
    description: string;

    discountPercent: number;
    base_price: number;
    finalPrice: number;

    image: string | null;
    stock: number;

    categoryId: number;

    variants: Variant[];
}