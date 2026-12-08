import {useEffect, useState} from "react";
import type {Order} from "../../interfaces/orders.ts";
import * as React from "react";
import type {Product} from "../../interfaces/products.ts";
import productsApi from "../../services/productsApi.ts";
import ordersApi from "../../services/ordersApi.ts";
import type {User} from "../../interfaces/users.ts";


export default function OrderView({order, user, setOrders}: {
    order: Order;
    user: User;
    setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
    const [attention, setAttention] = useState(false);
    const [attentionStatusSwich, setAttentionStatusSwich] = useState(false);
    const [attentionDelete, setAttentionDelete] = useState(false);
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            const {product} = await productsApi.getProductById(order.items[0].productId);

            setProduct(product);
        }
        fetchData();
    }, []);

    const getCurrentVariant = (variantId: number) => {
        return product?.variants.find(v => v.id === variantId)
    }

    const handleCancelOrder = async () => {
        const data = await ordersApi.cancelOrder(user.id, order.id)
        if (data.message === 'Success') {
            setOrders(prev => prev.map((ord) => {
                if (ord.id === order.id) {
                    ord.status = 'cancelled'
                }
                return ord
            }))
            setAttention(false)
        } else {
            console.error("Cancel order", data.message)
        }

    }

    const handleDeleteOrder = async () => {
        const {message} = await ordersApi.deleteOrder(user.id, order.id)
        if (message === 'Success') {
            setOrders(prev => prev.filter((ord) => ord.id !== order.id))

            setAttention(false)
        } else {
            console.error(message)
        }
    }

    const handleSwotchStatus = async () => {
        const data = await ordersApi.updateOrder(user.id, order.id, {status: 'completed', items: order.items});
        if (data.message === 'Success') {
            setOrders(prev => prev.map((ord) => {
                if (ord.id === order.id) {
                    ord.status = 'completed'
                }
                return ord
            }))
            setAttention(false)
        } else {
            console.error("Status switch error: ", data.message)

        }
    }

    return (
        <div className="panel" style={{marginTop: "16px"}}>
            <div style={{display: "flex", gap: "8px", marginBottom: "12px"}}>
                {user.role_code === 'admin' &&
                    (attentionDelete ? (
                        <div style={{display: "flex", gap: "8px", flexDirection: "column", alignItems: "center"}}>
                            <p style={{color: "var(--danger)", margin: 0}}>
                                Данное действие не обратимо, вы уверены?
                            </p>
                            <div style={{display: "flex", gap: "8px"}}>
                                <button className="btn btn-danger" onClick={handleDeleteOrder}>Да</button>
                                <button className="btn btn-danger" onClick={() => setAttentionDelete(false)}>Нет
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button className="btn btn-danger" onClick={() => setAttentionDelete(true)}>
                            Удалить
                        </button>
                    ))}
            </div>
            <div style={{display: "flex", gap: "8px", marginBottom: "12px"}}>
                {['admin', 'manager'].includes(user.role_code) && !['cancelled', 'completed'].includes(order?.status ?? '-') &&
                    (attentionStatusSwich ? (
                        <div style={{display: "flex", gap: "8px", flexDirection: "column", alignItems: "center"}}>
                            <p style={{color: "var(--danger)", margin: 0}}>
                                Данное действие не обратимо, вы уверены?
                            </p>
                            <div style={{display: "flex", gap: "8px"}}>
                                <button className="btn btn-danger" onClick={handleSwotchStatus}>Да</button>
                                <button className="btn btn-danger" onClick={() => setAttentionStatusSwich(false)}>Нет
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button className="btn btn-danger" onClick={() => setAttentionStatusSwich(true)}>
                            Отметить выполненым
                        </button>
                    ))}
            </div>

            <div className="panel">
                <p><strong>Дата заказа:</strong> {order.createdAt}</p>
                <p><strong>Статус заказа:</strong> {order.status}</p>
                <p><strong>ФИО клиента:</strong> {order.user?.fullName}</p>
                <p>
                    <strong>Итоговая сумма:</strong>{order.totalPrice}
                </p>
                {attention ?
                    <div>
                        <p>Это действие не обратимо вы уверены?</p>
                        <button onClick={() => setAttention(false)}>Нет</button>
                        <button onClick={handleCancelOrder}>Да</button>
                    </div>
                    :
                    <button disabled={order?.status === 'cancelled' || order?.status === 'completed'}
                            onClick={() => setAttention(true)}>Отменить</button>
                }

            </div>

            <div className="panel">
                <h3 style={{margin: "0 0 12px 0"}}>Состав заказа:</h3>

                {order.items.map((item) => (
                    <div key={`item_${item.id}`} className="panel" style={{marginBottom: "12px", marginTop: "8px"}}>
                        <p>
                            <strong>Модель:</strong> {product?.manufacturer_name ?? '-'} | {product?.name ?? '-'}
                        </p>
                        <p><strong>Выбранный
                            размер:</strong> {getCurrentVariant(item.variantId)?.size ?? '-'}</p>
                        <p><strong>Количество:</strong> {item.quantity}</p>
                        <p><strong>Цена за единицу:</strong> {item.unit_price}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}