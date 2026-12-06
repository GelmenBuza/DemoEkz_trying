import {useState} from "react";
import type {Order} from "../../interfaces/orders.ts";
import type {Product} from "../../interfaces/products.ts";
import * as React from "react";
import type {OrderItem} from "../../interfaces/orderItems.ts";
import type {User} from "../../interfaces/users.ts";
import type {Variant} from "../../interfaces/variants.ts";

export default function OrderView({order, setOrders, products, setProducts, userRole, users}: {
    order: Order;
    setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    userRole: string;
    users: User[];
}) {
    const [attention, setAttention] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [draftItems, setDraftItems] = useState<OrderItem[]>([]);

    const handleStartEdit = () => {
        setDraftItems(order.items.map((item) => ({...item})));
        setIsUpdating(true);
        setAttention(false);
    };

    const handleCancelEdit = () => {
        setIsUpdating(false);
        setDraftItems([]);
    };

    const getAvailableQuantity = (variantId: number, remainderOnWarehouse: number) => {
        const reservedInOriginal = order.items
            .filter((i) => i.variantId === variantId)
            .reduce((acc, i) => acc + i.quantity, 0);
        return remainderOnWarehouse + reservedInOriginal;
    };

    const handleProductChange = (itemId: number, newProductId: string) => {
        const product = products.find((p) => p.id === +newProductId);
        if (!product) return;

        setDraftItems((prev) =>
            prev.map((item) => {
                if (item.id !== itemId) return item;

                return {
                    ...item,
                    product_id: product.id,
                    product_name: product.name,
                    manufacturer_name: product.manufacturer_name,
                    unit_price: product.base_price,
                    variant_id: -1,
                    size: "",
                    quantity: 1,
                };
            })
        );
    };

    const handleVariantChange = (itemId: number, product: Product, newVariantId: string) => {
        const variant = product?.variants.find((v) => v.id === +newVariantId);
        if (!variant) return;

        setDraftItems((prev) =>
            prev.map((item) => {
                if (item.id !== itemId) return item;

                return {
                    ...item,
                    variant_id: variant.id,
                    size: variant.size,
                    quantity: 1,
                };
            })
        );
    };

    const handleQuantityChange = (itemId: number, newQuantity: string) => {
        setDraftItems((prev) =>
            prev.map((item) =>
                item.id === itemId ? {...item, quantity: +newQuantity} : item
            )
        );
    };

    const handleSaveOrder = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const isValid = draftItems.every(
            (item) => item.productId > 0 && item.variantId > 0 && item.quantity >= 1
        );
        if (!isValid) return;

        setProducts((prev) =>
            prev.map((product) => {
                const updatedVariants = product.variants.map((variant) => {
                    const returnedQuantity = order.items
                        .filter((i) => i.variantId === variant.id)
                        .reduce((sum, i) => sum + i.quantity, 0);

                    const takenQty = draftItems
                        .filter((i) => i.variantId === variant.id)
                        .reduce((sum, i) => sum + i.quantity, 0);

                    if (returnedQuantity === 0 && takenQty === 0) return variant;

                    return {
                        ...variant,
                        quantity: variant.quantity + returnedQuantity - takenQty,
                    };
                });

                return {...product, variants: updatedVariants};
            })
        );

        setOrders((prev) =>
            prev.map((o) => (o.id === order.id ? {...o, items: draftItems} : o))
        );

        setIsUpdating(false);
    };

    const handleDeleteOrder = () => {
        setProducts((prev) =>
            prev.map((product) => {
                let currentProduct = product;
                for (const orderItem of order.items) {
                    if (currentProduct.id === orderItem.productId) {
                        const updatedVariants = currentProduct.variants.map((variant) =>
                            variant.id === orderItem.variantId
                                ? {...variant, quantity: variant.quantity + orderItem.quantity}
                                : variant
                        );
                        currentProduct = {...currentProduct, variants: updatedVariants};
                    }
                }
                return currentProduct;
            })
        );

        setOrders((prev) => prev.filter((o) => o.id !== order.id));
    };

    const displayedItems = isUpdating ? draftItems : order.items;

    const currentUser = users.find((user) => user.id === order.userId)

    const getCurrentProduct = (id: number): Product | null => {
        const product = products.find((p) => p.id === id);

        if (!product) return null;
        return product
    }

    const getCurrentVariant = (id: number, productId: number): Variant | null => {
        const product = getCurrentProduct(productId);
        if (!product) return null;

        const variant = product.variants.find((v) => v.id === id);
        if (!variant) return null;
        return variant;
    }

    return (
        <div className="panel" style={{marginTop: "16px"}}>
            <div style={{display: "flex", gap: "8px", marginBottom: "12px"}}>
                {userRole === "admin" && !isUpdating && (
                    <button className="btn btn-primary" onClick={handleStartEdit}>
                        Редактировать
                    </button>
                )}

                {!isUpdating &&
                    (attention ? (
                        <div style={{display: "flex", gap: "8px", flexDirection: "column", alignItems: "center"}}>
                            <p style={{color: "var(--danger)", margin: 0}}>
                                Данное действие не обратимо, вы уверены?
                            </p>
                            <div style={{display: "flex", gap: "8px"}}>
                                <button className="btn btn-danger" onClick={handleDeleteOrder}>Да</button>
                                <button className="btn btn-danger" onClick={() => setAttention(false)}>Нет</button>
                            </div>
                        </div>
                    ) : (
                        <button className="btn btn-danger" onClick={() => setAttention(true)}>
                            Удалить
                        </button>
                    ))}
            </div>

            <div className="panel">
                <p><strong>Дата заказа:</strong> {order.createdAt}</p>
                <p><strong>ФИО клиента:</strong> {currentUser?.fullName ?? '-'}</p>
                <p>
                    <strong>Итоговая сумма:</strong>{" "}
                    {displayedItems.reduce((acc, item) => {
                        const hasDiscount = products.find((p) => p.id === item.productId)?.discountPercent;
                        const price = hasDiscount ? item.unit_price * 0.75 : item.unit_price;
                        return acc + price * item.quantity;
                    }, 0)}
                </p>
            </div>

            <div className="panel">
                <h3 style={{margin: "0 0 12px 0"}}>Состав заказа:</h3>

                {isUpdating ? (
                    <form onSubmit={handleSaveOrder}>
                        {draftItems.map((item) => {
                            const currentProduct = products.find((p) => p.id === item.productId);
                            if (!currentProduct) {
                                console.error("Нет продукта во вьюшке")
                                return;
                            }
                            const currentVariant = currentProduct?.variants.find(
                                (v) => v.id === item.variantId
                            );
                            const maxQty = currentVariant
                                ? getAvailableQuantity(currentVariant.id, currentVariant.quantity)
                                : 1;

                            return (
                                <div key={`item_${item.id}`} className="panel"
                                     style={{marginBottom: "12px", marginTop: "8px"}}>
                                    <div style={{marginBottom: "8px"}}>
                                        <label>
                                            <strong>Модель: </strong>
                                            <select
                                                value={item.productId}
                                                onChange={(e) => handleProductChange(item.id, e.target.value)}
                                            >
                                                {products.map((product) => (
                                                    <option value={product.id} key={product.id}>
                                                        {product.manufacturer_name} | {product.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                    </div>

                                    <div style={{marginBottom: "8px"}}>
                                        <label>
                                            <strong>Выбранный размер: </strong>
                                            <select
                                                value={item.variantId}
                                                onChange={(e) =>
                                                    handleVariantChange(item.id, currentProduct, e.target.value)
                                                }
                                            >
                                                <option value="-1">-- Выбор размера --</option>
                                                {currentProduct?.variants.map((variant) => {
                                                    const available = getAvailableQuantity(variant.id, variant.quantity);
                                                    return (
                                                        <option
                                                            value={variant.id}
                                                            key={variant.id}
                                                            disabled={available === 0}
                                                        >
                                                            {variant.size} (доступно: {available})
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </label>
                                    </div>

                                    <div style={{marginBottom: "8px"}}>
                                        <label>
                                            <strong>Количество: </strong>
                                            <input
                                                type="number"
                                                min={1}
                                                max={maxQty}
                                                value={item.quantity}
                                                disabled={item.variantId === -1}
                                                onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                            />
                                        </label>
                                    </div>

                                    <p><strong>Цена за единицу:</strong> {item.unit_price}</p>
                                </div>
                            );
                        })}

                        <div style={{display: "flex", gap: "8px"}}>
                            <button type="submit" className="btn btn-primary">Сохранить</button>
                            <button type="button" className="btn btn-danger" onClick={handleCancelEdit}>
                                Отмена
                            </button>
                        </div>
                    </form>
                ) : (
                    order.items.map((item) => (
                        <div key={`item_${item.id}`} className="panel" style={{marginBottom: "12px", marginTop: "8px"}}>
                            <p>
                                <strong>Модель:</strong> {getCurrentProduct(item.productId)?.manufacturer_name ?? '-'} | {getCurrentProduct(item.productId)?.name ?? '-'}
                            </p>
                            <p><strong>Выбранный
                                размер:</strong> {getCurrentVariant(item.variantId, item.productId)?.size ?? '-'}</p>
                            <p><strong>Количество:</strong> {item.quantity}</p>
                            <p><strong>Цена за единицу:</strong> {item.unit_price}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}