const {User, Order, Product, OrderItem, Variant} = require("../models");
const {Op} = require("sequelize");
const {sequelize} = require("../database");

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
                include: [
                    {
                        model: OrderItem,
                        as: 'items',
                        attributes: {exclude: ['createdAt', 'updatedAt']}
                    },
                    {
                        model: User,
                        as: 'user',
                        attributes: {exclude: ['createdAt', 'updatedAt']},
                    },
                ]
            });
            res.status(200).json({message: 'Success', orders: orders});
        } else {
            const orders = await Order.findAll({
                where: {
                    userId: {
                        [Op.eq]: userId,
                    }
                },
                include: [
                    {
                        model: OrderItem,
                        as: 'items',
                        attributes: {exclude: ['createdAt', 'updatedAt']}
                    },
                    {
                        model: User,
                        as: 'user',
                        attributes: {exclude: ['createdAt', 'updatedAt']},
                    },
                ]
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
        }

        const user = await User.findByPk(userId);
        if (!user) {
            res.status(401).send('User not found');
        }

        const {productId, variants} = req.body;

        if (!productId) {
            res.status(404).send('ProductId not found');
        }

        if (!variants) {
            res.status(404).send('Variant not found');
        }

        const transaction = await sequelize.transaction();
        try {
            const variantsDB = await Variant.findAll({attributes: {exclude: ['createdAt', 'updatedAt']}});

            // console.log(JSON.stringify(variantsDB, null, 4));
            // TODO: ДОДЕЛАТЬ ТРАНЗАКЦИЮ!!!
            let flag = false;
            let totalCount = 0;
            for (v of variants) {
                variantsDB.find(variant => {
                    if (variant.id === v.id) {
                        if (variant.quantity < v.quantity) {
                            flag = true;
                            res.status(400).json({message: ''});
                        }
                        totalCount += v.quantity;
                    }
                })
            }
            if (flag) {
                return;
            }
            const product = await Product.findByPk(productId, {attributes: {exclude: ['createdAt', 'updatedAt']}});
            const totalPrice = totalCount * product.base_price;
            console.log(JSON.stringify(product), totalPrice, totalCount);
            //
            // const order = await Order.create({
            //     status: 'new',
            //
            // })


        } catch (err) {
            res.status(400).json({message: 'Variant quantity does not exist'});
            transaction.rollback();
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