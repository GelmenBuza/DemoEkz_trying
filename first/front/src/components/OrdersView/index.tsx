import OrderView from "../OrderView";
import {useEffect, useState} from "react";
import type {User} from "../../interfaces/users.ts";
import * as React from "react";
import type {Order} from "../../interfaces/orders.ts";
import ordersApi from "../../services/ordersApi.ts";

export default function OrdersView({user}: {
    user: User;
}) {

    const [orders, setOrders] = useState<Order[]>([]);

    useEffect(() => {
        const fetchOrders = async () => {
            const {orders} = await ordersApi.getOrders(user.id);

            setOrders(orders);
        }
        fetchOrders();
    }, [])


    return (
        <div className="panel">
            <div className="page-bar">
                <h1>Заказы</h1>
            </div>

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
        </div>
    );
}