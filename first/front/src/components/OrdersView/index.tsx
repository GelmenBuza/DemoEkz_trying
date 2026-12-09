import OrderView from "../OrderView";
import {useEffect, useState} from "react";
import type {User} from "../../interfaces/users.ts";
import type {Order} from "../../interfaces/orders.ts";
import ordersApi from "../../services/ordersApi.ts";

export default function OrdersView({user}: {
    user: User;
}) {

    const [orders, setOrders] = useState<Order[]>([]);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        setError('');
        const fetchOrders = async () => {
            const res = await ordersApi.getOrders(user.id);
            if (res.status === 401) {
                setError('Вы не авторизованы')
                return
            }
            if (res.status === 404) {
                setError('Заказов нет')
                return
            }

            const {orders} = res

            setOrders(orders);
        }
        fetchOrders();
    }, [])


    return (
        <div className="panel">
            <div className="page-bar">
                <h1>Заказы</h1>
            </div>

            {error ? (
                <div className='catalog-list'>
                    <p>{error}</p>
                </div>
            ) : (
                <div className="catalog-list">
                    {orders.map((order) => (
                        <OrderView
                            key={`order_${order.id}`}
                            order={order}
                            user={user}
                            setOrders={setOrders}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}