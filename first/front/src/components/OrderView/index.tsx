import {useEffect, useState} from "react";
import type {Order} from "../../interfaces/orders.ts";
import * as React from "react";
import type {Product} from "../../interfaces/products.ts";
import productsApi from "../../services/productsApi.ts";
import ordersApi from "../../services/ordersApi.ts";
import type {User} from "../../interfaces/users.ts";
import BtnWithAttention from "../btnWithAttention";


export default function OrderView({order, user, setOrders}: {
    order: Order;
    user: User;
    setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
    const [attention, setAttention] = useState(false);
    const [attentionStatusSwitch, setAttentionStatusSwitch] = useState(false);
    const [attentionDelete, setAttentionDelete] = useState(false);
    const [product, setProduct] = useState<Product | null>(null);
    const [error, setError] = useState<string>('');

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
            setError('Ошибка отмены заказа, попробуйте позже')
            console.error("Cancel order", data.message)
        }

    }

    const handleDeleteOrder = async () => {
        const {message} = await ordersApi.deleteOrder(user.id, order.id)
        if (message === 'Success') {
            setOrders(prev => prev.filter((ord) => ord.id !== order.id))

            setAttention(false)
        } else {
            setError('Ошибка удаления заказа, попробуйте позже')
            console.error(message)
        }
    }

    const handleSwitchStatus = async () => {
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
            setError('Ошибка смены статуса заказа, попробуйте позже')
            console.error("Status switch error: ", data.message)

        }
    }

    return (
        <div className="panel" style={{marginTop: "16px"}}>
            {error && <div>
                <p>{error}</p>
            </div>}
            <BtnWithAttention flag={user.role_code === 'admin'} attention={attentionDelete}
                              setAttention={setAttentionDelete} callBack={handleDeleteOrder} text={'Удалить'}/>
            <BtnWithAttention
                flag={['admin', 'manager'].includes(user.role_code) && !['cancelled', 'completed'].includes(order?.status ?? '-')}
                attention={attentionStatusSwitch} setAttention={setAttentionStatusSwitch}
                callBack={handleSwitchStatus} text={'Отметить завершенным'}/>
            <BtnWithAttention
                flag={(['admin', 'manager'].includes(user.role_code) || order.userId === user.id) && !['cancelled', 'completed', undefined].includes(order.status)}
                attention={attention}
                setAttention={setAttention} callBack={handleCancelOrder} text={'Отменить'}/>

            <div className="panel">
                <p><strong>Дата заказа:</strong> {order.createdAt}</p>
                <p><strong>Статус заказа:</strong> {order.status}</p>
                <p><strong>ФИО клиента:</strong> {order.user?.fullName}</p>
                <p>
                    <strong>Итоговая сумма:</strong>{order.totalPrice}
                </p>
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