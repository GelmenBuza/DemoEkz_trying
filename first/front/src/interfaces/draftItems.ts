export interface DraftItem {
    productId: number;
    items: {
        id: number;
        quantity: number;
    }[]

}