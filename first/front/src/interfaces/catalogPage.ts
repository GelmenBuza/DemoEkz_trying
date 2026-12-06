import type {InitialDataset} from "./initialDataset.ts";
import type {Product} from "./products.ts";
import type {Order} from "./orders.ts";
import type {Category} from "./categories.ts";
import type {User} from "./users.ts";
import * as React from "react";

export interface CatalogInterface {
    initialDataset: InitialDataset;
    products: Product[];
    orders: Order[];
    categories: Category[] | undefined;
    user: User | null;
    navigateTo: (nextScreen: "catalog" | "detail" | "login" | "orders") => void;
    setSelectedProductId: React.Dispatch<React.SetStateAction<number | null>>;
}