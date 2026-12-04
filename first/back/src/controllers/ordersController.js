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
            const unit_price = product.base_price - (product.base_price * discount)
            const totalPrice = totalCount * unit_price;

            const order = await Order.create({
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

const updateOrder = async (req, res) => {

}

const deleteOrder = async (req, res) => {

}

module.exports = {getOrders, createOrder, updateOrder, deleteOrder}