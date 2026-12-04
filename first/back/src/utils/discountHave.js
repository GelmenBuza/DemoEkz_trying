const {Order, OrderItem} = require('../models')


const discountHave = async (checkId) => {
    const month = new Date().getMonth();
    const idsInOrder = []

    const orders = await Order.findAll({include: [{model: OrderItem, as: 'items'}]})


    orders.forEach(order => {
        if (order['createdAt'].getMonth() === month - 1) {
            order.items.forEach(orderItem => {
                if (!idsInOrder.includes(orderItem.productId) && order.status !== 'cancelled') {
                    idsInOrder.push(orderItem.productId)
                }
            })
        }
    })

    return !idsInOrder.includes(checkId);
}

module.exports = {discountHave};

// discountSet()

