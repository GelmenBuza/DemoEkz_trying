const {User, Order, Product, OrderItem, Variant} = require("../models");
const {Op} = require("sequelize");
const {sequelize} = require("../database");
const {discountHave} = require("../utils/discountHave");

const getOrders = async (req, res) => {
    try {
        const userId = req?.headers['x-user-id'] || undefined;
        if (!userId) {
            res.status(401).send('Not authorized');
            return;
        }

        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).send('User not found');
            return;
        }
        if (['admin', 'manager'].includes(user.role_code)) {
            const orders = await Order.findAll({
                include: [{
                    model: OrderItem, as: 'items', attributes: {exclude: ['createdAt', 'updatedAt']}
                }, {
                    model: User, as: 'user', attributes: {exclude: ['createdAt', 'updatedAt']},
                },]
            });

            if (!orders || !orders.length) {
                res.status(404).send('Orders not found');
                return;
            }

            res.status(200).json({message: 'Success', orders: orders});
        } else {
            const orders = await Order.findAll({
                where: {
                    userId: {
                        [Op.eq]: userId,
                    }
                }, include: [{
                    model: OrderItem, as: 'items', attributes: {exclude: ['createdAt', 'updatedAt']}
                }, {
                    model: User, as: 'user', attributes: {exclude: ['createdAt', 'updatedAt']},
                },]
            })

            if (!orders || !orders.length) {
                res.status(404).send('Orders not found');
                return;
            }

            res.status(200).json({message: 'Success', orders: orders});
        }
    } catch (err) {
        res.status(500).json({message: 'Internal server error'});
        console.error(err);
    }


}

const createOrder = async (req, res) => {
    try {
        const userId = req?.headers['x-user-id'] || undefined;
        if (!userId) {
            res.status(401).send('Not authorized');
            return;
        }

        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).send('User not found');
            return;
        }

        const {productId, variants} = req.body;

        if (!productId) {
            res.status(404).send('ProductId not found');
            return;
        }

        if (!variants) {
            res.status(404).send('Variant not found');
            return;
        }

        const product = await Product.findByPk(productId, {attributes: {exclude: ['createdAt', 'updatedAt']}});
        if (!product) {
            res.status(404).send('Product not found');
            return;
        }

        const t = await sequelize.transaction();
        try {
            const variantsDB = await Variant.findAll({
                attributes: {exclude: ['createdAt', 'updatedAt']}, transaction: t
            });
            const discount = await discountHave(productId) ? 0.25 : 0;

            let flag = false;
            let totalCount = 0;
            for (const v of variants) {
                variantsDB.find(variant => {
                    if (variant.id === v.id) {
                        if (variant.quantity < v.quantity) {
                            flag = true;
                            res.status(400).json({message: 'Остаток товара на складе меньше чем в заказе'});
                        }
                        totalCount += v.quantity;
                    }
                })
            }
            if (flag) {
                return;
            }
            if (totalCount === 0) {
                res.status(404).json({message: 'В заказе нет вариантов'});
                return;
            }
            const unit_price = product.base_price - (product.base_price * discount)
            const totalPrice = totalCount * unit_price;

            const orderLastId = await Order.max('id')

            const order = await Order.create({
                id: orderLastId + 1,
                status: 'new', totalPrice, totalCount, userId: userId
            }, {transaction: t})


            const dataToBulk = variants.map((v) => {
                return {
                    orderId: order.id,
                    variantId: v.id,
                    productId: product.id,
                    quantity: v.quantity,
                    unit_price: unit_price,
                }
            })


            await OrderItem.bulkCreate(dataToBulk, {transaction: t});

            await Product.update({stock: product.stock - totalCount}, {
                where: {
                    id: product.id
                }, transaction: t
            })

            for (const v of variants) {
                const quantityVariant = await Variant.findByPk(v.id, {attributes: ['quantity'], transaction: t});
                await Variant.update({quantity: quantityVariant.quantity - v.quantity}, {
                    where: {id: v.id}, transaction: t
                });
            }

            const finalOrder = await Order.findOne({
                where: {id: order.id},
                attributes: {exclude: ['createdAt', 'updatedAt']},
                include: {model: OrderItem, as: 'items', attributes: {exclude: ['createdAt', 'updatedAt']}},
                transaction: t
            });

            await t.commit()

            res.status(200).json({message: 'Success', order: finalOrder});
        } catch (err) {
            await t.rollback();
            res.status(400).json({message: 'Ошибка при создании заказа, попробуйте позже'});
            console.error(err);
        }

    } catch (err) {
        res.status(500).json({message: 'Internal server error'});
        console.error(err);
    }
}

const cancelOrder = async (req, res) => {
    try {
        const userId = req?.headers['x-user-id'] || undefined;
        if (!userId) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        const orderId = Number(req.params.id)
        if (!orderId) {
            res.status(404).json({message: 'orderId not found'});
            return;
        }

        const order = await Order.findByPk(orderId);
        if (!order) {
            res.status(404).json({message: 'Order not found'});
            return;
        }

        if (user.id !== order.userId) {
            if ((user.role_code !== 'manager' && user.role_code !== 'admin')) {
                res.status(403).json({message: 'Forbidden'});
                return;
            }
            res.status(403).json({message: 'Forbidden'});
            return;
        }

        if (order.status === 'cancelled') {
            res.status(403).json({message: 'Отмененный заказ изменить нельзя'});
            return;
        }

        const t = await sequelize.transaction();

        try {
            await Order.update({status: 'cancelled'}, {
                where: {id: orderId}, transaction: t
            })

            const itemsInOrder = await OrderItem.findAll({
                where: {orderId}, attributes: ['quantity', 'variantId', 'productId'], transaction: t,
            });

            for (const item of itemsInOrder) {
                const variant = await Variant.findByPk(item.variantId, {attributes: ['quantity'], transaction: t});
                const product = await Product.findByPk(item.productId, {attributes: ['stock'], transaction: t});

                if (!variant) {
                    res.status(404).json({message: 'Variant not found'});
                    return;
                }

                if (!product) {
                    res.status(404).json({message: 'Product not found'});
                    return;
                }


                await Variant.update({
                    quantity: variant.quantity + item.quantity
                }, {
                    where: {
                        id: item.variantId, productId: item.productId,
                    }, transaction: t,
                })

                await Product.update({
                    stock: product.stock + item.quantity
                }, {
                    where: {id: item.productId}, transaction: t
                })
            }


            const updatedOrder = await Order.findByPk(orderId, {
                attributes: {exclude: ['createdAt', 'updatedAt']},
                include: {model: OrderItem, as: 'items', attributes: {exclude: ['createdAt', 'updatedAt']}},
                transaction: t,
            });
            await t.commit()

            res.status(200).json({message: 'Success', order: updatedOrder});
            return;

        } catch (err) {
            await t.rollback();
            console.error(err);
            res.status(404).json({message: 'Ошибка при отмене заказа'});
            return;
        }

    } catch (err) {
        res.status(500).json({message: 'Internal server error'});
        console.error(err);
    }

}

const updateOrder = async (req, res) => {
    try {
        const userId = req?.headers['x-user-id'] || undefined;
        if (!userId) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        // console.log(JSON.stringify(user, null, 4));
        if (user.role_code !== 'manager' && user.role_code !== 'admin') {
            res.status(403).json({message: 'Forbidden'});
            return;
        }

        const orderId = Number(req.params.id)
        if (!orderId) {
            res.status(404).json({message: 'orderId not found'});
            return;
        }

        const order = await Order.findByPk(orderId);
        if (!order) {
            res.status(404).json({message: 'Order not found'});
            return;
        }

        if (order.status === 'cancelled') {
            res.status(403).json({message: 'Отмененный заказ изменить нельзя'});
            return;
        }

        console.log(JSON.stringify(order, null, 4));

        const {updatedOrder} = req.body;

        if (!updatedOrder) {
            res.status(404).json({message: 'Body empty'});
            return;
        }

        console.log(updatedOrder)

        const t = await sequelize.transaction();
        try {
            const status = updatedOrder.status || order.status;
            const updatedItems = updatedOrder.items || [];

            await Order.update({status}, {where: {id: orderId}, transaction: t})

            if (!updatedItems || updatedItems.length === 0) {
                const finalOrder = await Order.findByPk(orderId, {
                    include: {
                        model: OrderItem,
                        as: 'items',
                        attributes: {exclude: ['createdAt', 'updatedAt']}
                    },
                    transaction: t
                });

                await t.commit()

                res.status(200).json({message: 'Success', order: finalOrder});
                return;
            }
            let totalPrice = 0;
            let totalCount = 0;
            for (const item of updatedItems) {
                console.log('----------------------------', item, orderId)
                const orderItemQuantity = await OrderItem.findOne({
                    where: {variantId: item.variantId, orderId},
                    attributes: ['quantity'],
                    transaction: t
                });
                const deltaQuantity = item.quantity - orderItemQuantity.quantity;

                const {productId} = await Variant.findByPk(item.variantId, {attributes: ['productId'], transaction: t});

                const variantQuantity = await Variant.findByPk(item.variantId, {
                    attributes: ['quantity'],
                    transaction: t
                });
                if (deltaQuantity > 0) {
                    if (variantQuantity.quantity - deltaQuantity < 0) {
                        await t.rollback();
                        res.status(404).json({message: 'На складе недостаточно товара'});
                        return;
                    }
                }

                await OrderItem.update(
                    {quantity: item.quantity},
                    {
                        where: {variantId: item.variantId, orderId},
                        transaction: t
                    },
                )

                const {unit_price} = await OrderItem.findOne({
                    where: {variantId: item.variantId, orderId},
                    transaction: t,
                    attributes: ['unit_price'],
                })

                totalPrice += unit_price * item.quantity;
                totalCount += item.quantity;

                await Variant.update(
                    {quantity: variantQuantity.quantity - deltaQuantity},
                    {
                        where: {id: item.variantId},
                        transaction: t
                    }
                )

                const {stock} = await Product.findOne({
                    where: {id: productId},
                    attributes: ['stock'],
                    transaction: t
                });

                await Product.update(
                    {stock: stock - deltaQuantity},
                    {where: {id: productId}, transaction: t}
                )
            }

            await Order.update(
                {totalPrice, totalCount},
                {
                    where: {id: orderId},
                    transaction: t
                }
            )

            const finalOrder = await Order.findByPk(orderId, {
                include: {
                    model: OrderItem,
                    as: 'items',
                    attributes: {exclude: ['createdAt', 'updatedAt']}
                }, attributes: {exclude: ['createdAt', 'updatedAt']},
                transaction: t
            },);

            await t.commit()
            res.status(200).json({message: 'Success', order: finalOrder});
            return;

        } catch (err) {
            await t.rollback();

            console.error(err);
            res.status(404).json({message: 'Ошибка при обновлении заказа'})
        }
    } catch (err) {
        res.status(500).json({message: 'Internal server error'});
        console.error(err);
    }
}

const deleteOrder = async (req, res) => {
    try {
        const userId = req?.headers['x-user-id'] || undefined;

        if (!userId) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).json({message: 'Not authorized'});
            return;
        }
        if (user.role_code !== 'admin') {
            res.status(403).json({message: 'Forbidden'});
            return;
        }

        const orderId = Number(req.params.id)
        if (!orderId) {
            res.status(404).json({message: 'orderId not found'});
            return;
        }

        const order = await Order.findByPk(orderId);
        if (!order) {
            res.status(404).json({message: 'Order not found'});
            return;
        }

        const t = await sequelize.transaction();

        try {
            if (order.status === 'cancelled' || order.status === 'completed') {
                await OrderItem.destroy({where: {orderId: order.id}, transaction: t});
                await Order.destroy({where: {id: order.id}, transaction: t});

                await t.commit()

                res.status(200).json({message: 'Success'});
                return;
            } else {
                const orderItems = await OrderItem.findAll({where: {orderId: order.id}, transaction: t});
                const productId = orderItems[0].productId
                let totalCount = 0;
                for (const orderItem of orderItems) {
                    totalCount += orderItem.quantity;
                    const {quantity} = await Variant.findByPk(orderItem.variantId, {
                        attributes: ['quantity'],
                        transaction: t
                    });
                    await Variant.update(
                        {quantity: quantity + orderItem.quantity},
                        {
                            where: {id: orderItem.variantId},
                            transaction: t
                        }
                    )
                }

                const {stock} = await Product.findByPk(productId, {attributes: ['stock'], transaction: t});
                await Product.update({stock: stock + totalCount}, {where: {id: productId}, transaction: t})

                await OrderItem.destroy({where: {orderId: orderId}, transaction: t});
                await Order.destroy({where: {id: orderId}, transaction: t});

                await t.commit();

                res.status(200).json({message: 'Success'});
                return;
            }
        } catch (err) {
            await t.rollback();
            console.error(err);
            res.status(404).json({message: 'Ошибка при удалении заказа'});
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Internal server error'});
    }
}

module.exports = {getOrders, createOrder, updateOrder, deleteOrder, cancelOrder}