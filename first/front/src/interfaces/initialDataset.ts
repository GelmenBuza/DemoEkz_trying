import type {User} from "./users.ts";
import type {Product} from "./products.ts";
import type {Order} from "./orders.ts";
import type {Category} from "./categories.ts";

export interface InitialDataset {
    companyName: string;
    catalogTitle: string;
    users: User[];
    products?: Product[];
    orders?: Order[];
    categories?: Category[];
}