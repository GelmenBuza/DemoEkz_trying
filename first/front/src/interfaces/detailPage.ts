import type {User} from "./users.ts";
import type {Order} from "./orders.ts";
import type {Product} from "./products.ts";
import type {DraftItem} from "./draftItems.ts";
import * as React from "react";
import type {Category} from "./categories.ts";
import type {Notice} from "./notice.ts";

export interface DetailInterface {
    selectedProductId: number | null;
    handleBack: () => void;
    user: User | null;
    setDraftItems: React.Dispatch<React.SetStateAction<DraftItem[]>>;
    setNotice: React.Dispatch<React.SetStateAction<Notice | null>>;
}