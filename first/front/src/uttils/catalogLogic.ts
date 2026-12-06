import type {Product} from "../interfaces/products.ts";
import type {Order} from "../interfaces/orders.ts";

export function catalogLogic(products: Product[], orders: Order[]) {
    const month = new Date().getMonth();
    const idInOrder: number[] = []

    const updatedProduct = products

    orders.forEach(order => {
        if (+order["createdAt"].split('-')[1] === month) {
            order.items.find(item => {
                idInOrder.push(item.id);
            })
        }
    })

    updatedProduct.map((product) => {
        product.totalCount = product.variants.reduce((acc, ell) => acc + ell.quantity, 0);
        product.discount = product.id in idInOrder;
    })

    return updatedProduct;
}

