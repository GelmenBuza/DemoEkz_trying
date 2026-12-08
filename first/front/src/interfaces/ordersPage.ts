import type {User} from "./users.ts";


export interface OrdersInterface {
    user: User;
    handleBack: () => void;
}