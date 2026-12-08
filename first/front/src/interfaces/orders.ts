import type {OrderItem} from "./orderItems.ts";
import type {User} from "./users.ts";


export interface Order {
    id: number;
    status?: 'new' | 'completed' | 'cancelled';
    totalPrice?: number;
    totalCount?: number;
    userId: number;

    createdAt: string;

    items: OrderItem[];
    user?: User;
}