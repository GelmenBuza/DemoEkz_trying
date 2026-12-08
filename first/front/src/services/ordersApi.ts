import type {Variant} from "../interfaces/variants.ts";

const BASE_URL = import.meta.env['VITE_API_URL'];


const ordersApi = {
    getOrders: async (userId: number) => {
        try {
            const res = await fetch(`${BASE_URL}/orders`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': `${userId}`,
                }
            })
            if (!res.ok) {
                console.log('Orders fetch failed');
                return res;
            }

            return await res.json();

        } catch (err) {
            console.error("Error in getOrders: ", err);
            throw err;
        }
    },

    createOrder: async (userId: number, productId: number, variants: { id: number, quantity: number }[]) => {
        try {
            const res = await fetch(`${BASE_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': `${userId}`,
                },
                body: JSON.stringify({
                    productId,
                    variants,
                })
            })

            if (!res.ok) {
                console.log('Orders created failed');
                return res;
            }
            return await res.json();

        } catch (error) {
            console.error("Error in createOrder: ", error);
            throw error;
        }
    },

    updateOrder: async (userId: number, orderId: number, data: { status: string, items: { id: number, quantity: number }[] }) => {
        try {
            const res = await fetch(`${BASE_URL}/orders/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': `${userId}`,
                },
                body: JSON.stringify({updatedOrder: data})
            })
            if (!res.ok) {
                console.log('Orders updated failed');
                return res;
            }
            return await res.json();
        } catch (error) {
            console.error("Error in updateOrder: ", error);
            throw error;
        }
    },

    deleteOrder: async (userId: number, orderId: number) => {
        try {
            const res = await fetch(`${BASE_URL}/orders/${orderId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': `${userId}`,
                }
            })
            if (!res.ok) {
                console.log('Order delete failed');
                return res;
            }
            return await res.json();

        } catch (err) {
            console.error("Error in getOrders: ", err);
            throw err;
        }
    },

    cancelOrder: async (userId: number, orderId: number) => {
        try {
            const res = await fetch(`${BASE_URL}/orders/cancel/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': `${userId}`,
                }
            })
            if (!res.ok) {
                console.log('Order cancelled error');
                return res;
            }
            return res.json();
        } catch (error) {
            console.error("Error in cancelOrder: ", error);
            throw error;
        }
    }
}

export default ordersApi;