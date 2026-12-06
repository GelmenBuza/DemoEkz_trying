import type {User} from "./users.ts";
import type {Order} from "./orders.ts";
import * as React from "react";
import type {Product} from "./products.ts";

export interface OrdersInterface {
    user: User;
    handleBack: () => void;
    orders: Order[];
    setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    users: User[];
}