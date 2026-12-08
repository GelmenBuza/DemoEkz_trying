import type {User} from "./users.ts";
import * as React from "react";

export interface HeaderInterface {
    navigateTo: (nextScreen: "catalog" | "detail" | "login" | "orders") => void;
    COMPANY_NAME: string;
    user: User | null;
    handleLogout: () => void;
    setOpenDraftMenu: React.Dispatch<React.SetStateAction<boolean>>;

}