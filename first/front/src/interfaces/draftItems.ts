export interface DraftItem {
    productId: number;
    items: {
        variantId: number;
        quantity: number;
    }[]

}