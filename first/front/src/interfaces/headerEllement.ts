import type {User} from "./users.ts";
import * as React from "react";

export interface HeaderInterface {

    navigateTo: (nextScreen: string) => void;
    COMPANY_NAME: string;
    canManageOrders: boolean;
    user: User;
    handleLogout: () => void;
    setOpenDraftMenu: React.Dispatch<React.SetStateAction<boolean>>;

}