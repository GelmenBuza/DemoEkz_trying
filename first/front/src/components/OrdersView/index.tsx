import OrderView from "../OrderView";
import {useState} from "react";
import type {User} from "../../interfaces/users.ts";
import type {Order} from "../../interfaces/orders.ts";
import * as React from "react";
import type {Product} from "../../interfaces/products.ts";
import type {Variant} from "../../interfaces/variants.ts";

export default function OrdersView({user, orders, setOrders, products, setProducts, users}: {
    orders: Order[];
    setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    users: User[];
    user: User;
}) {
    const [creatingOrderFlag, setCreatingOrderFlag] = useState(false);

    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
    const [selectedCount, setSelectedCount] = useState(1);

    const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const user = users.find(u => u.id === +e.target.value) || null;
        setSelectedUser(user);
    };

    const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const product = products.find(p => p.id === +e.target.value) || null;
        setSelectedProduct(product);
        setSelectedVariant(null);
        setSelectedCount(1);
    };

    const handleVariantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const variant = selectedProduct?.variants.find(v => v.id === +e.target.value) || null;
        setSelectedVariant(variant);
        setSelectedCount(1);
    };

    const handleCreateOrder = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedUser || !selectedProduct || !selectedVariant || selectedCount < 1) {
            return;
        }

        const nextOrderId = orders.length > 0
            ? Math.max(...orders.map((o) => o.id)) + 1
            : 1;

        const newOrder = {
            id: nextOrderId,
            userId: selectedUser.id,
            createdAt: new Date().toISOString().slice(0, 10),
            items: [
                {
                    id: Date.now() + nextOrderId,
                    orderId: nextOrderId,
                    variantId: selectedVariant.id,
                    productId: selectedProduct.id,
                    quantity: selectedCount,
                    unit_price: selectedProduct.base_price,
                },
            ],
        };

        setProducts((prev) =>
            prev.map((product) => {
                if (product.id !== selectedProduct.id) return product;

                return {
                    ...product,
                    variants: product.variants.map((v) =>
                        v.id === selectedVariant.id
                            ? {...v, quantity: v.quantity - selectedCount}
                            : v
                    ),
                };
            })
        );

        setOrders((prev) => [...prev, newOrder]);
        handleAbortingOrder();
    };

    const handleAbortingOrder = () => {
        setCreatingOrderFlag(false);
        setSelectedUser(null);
        setSelectedProduct(null);
        setSelectedVariant(null);
        setSelectedCount(1);
    };

    return (
        <div className="panel">
            <div className="page-bar">
                <h1>Заказы</h1>
                <button className="btn btn-primary" onClick={() => setCreatingOrderFlag(true)}>
                    Создать заказ
                </button>
            </div>

            {creatingOrderFlag && (
                <div className="panel">
                    <h2>Создание заказа:</h2>
                    <form onSubmit={handleCreateOrder} className="catalog-list">
                        <label>
                            <select className="select" value={selectedUser?.id ?? -1} onChange={handleUserChange}>
                                <option value="-1">-- Выберите пользователя --</option>
                                {users.map(user => (
                                    <option value={user.id} key={user.id}>
                                        {user.fullName}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {selectedUser && (
                            <>
                                <label>
                                    <select className="select" value={selectedProduct?.id ?? -1}
                                            onChange={handleProductChange}>
                                        <option value="-1">-- Выбор товара --</option>
                                        {products.map(product => (
                                            <option value={product.id} key={product.id}>
                                                {product.manufacturer_name} | {product.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                {selectedProduct && (
                                    <>
                                        <label>
                                            <select className="select" value={selectedVariant?.id ?? -1}
                                                    onChange={handleVariantChange}>
                                                <option value="-1">-- Выбор размера --</option>
                                                {selectedProduct.variants.map(variant => (
                                                    <option
                                                        value={variant.id}
                                                        key={variant.id}
                                                        disabled={variant.quantity === 0}
                                                    >
                                                        {variant.size} (в наличии: {variant.quantity})
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        {selectedVariant && (
                                            <label>
                                                <input
                                                    className="input"
                                                    type="number"
                                                    min={1}
                                                    max={selectedVariant.quantity}
                                                    value={selectedCount}
                                                    onChange={(e) => setSelectedCount(+e.target.value)}
                                                />
                                            </label>
                                        )}
                                    </>
                                )}
                            </>
                        )}

                        <div className="header-actions">
                            {selectedVariant && (
                                <button className="btn btn-primary" type="submit">
                                    Создать
                                </button>
                            )}
                            <button className="btn btn-danger" onClick={handleAbortingOrder} type="button">
                                Отмена
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="catalog-list">
                {orders.map((order) => (
                    <OrderView
                        key={`order_${order.id}`}
                        order={order}
                        setOrders={setOrders}
                        products={products}
                        setProducts={setProducts}
                        userRole={user.role_code}
                        users={users}
                    />
                ))}
            </div>
        </div>
    );
}