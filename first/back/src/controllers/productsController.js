const {Op} = require("sequelize");
const {Product, Variant, Category} = require("../models");
const {discountHave} = require("../utils/discountHave");


const getProducts = async (req, res) => {
    try {
        const {search, categoryId, sort} = req.query;

        const where = {}
        let order = []

        if (search && search.trim()) {
            console.log('______________', search);
            where['name'] = {[Op.iLike]: `%${search.trim()}%`};
        }
        if (categoryId) {
            console.log('______________', categoryId);
            where['categoryId'] = Number(categoryId);
        }
        if (sort && sort.trim()) {
            if (sort === 'price_asc') {
                order = [['base_price', 'ASC']];
            } else if (sort === 'price_desc') {
                order = [['base_price', 'DESC']];
            }
        }

        const products = await Product.findAll({
            where: where,
            order: order,
            attributes: {exclude: ['createdAt', 'updatedAt']},
            include: [{model: Variant, as: 'variants', attributes: {exclude: ['createdAt', 'updatedAt']}}],
        })
        const normalizedProducts = await Promise.all(products.map(async (product) => {
            const isDiscount = await discountHave(product.id);
            const jsonProduct = product.toJSON();
            return {
                ...jsonProduct,
                discountPercent: isDiscount ? 25 : 0,
                finalPrice: isDiscount ? product.base_price * 0.75 : product.base_price
            }
        }))

        res.status(200).json({message: 'Success', products: normalizedProducts});
    } catch (err) {
        res.status(500).send({message: 'Eternal server error', error: err});
        console.error(err)
    }
}

const getProductById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const product = await Product.findByPk(id, {
            attributes: {exclude: ['createdAt', 'updatedAt']},
            include: {
                model: Variant,
                as: 'variants',
                attributes: {exclude: ['createdAt', 'updatedAt']}
            },
        });

        const isDiscount = await discountHave(product.id);
        const jsonProduct = product.toJSON();
        const normalizedProducts = {
            ...jsonProduct,
            discountPercent: isDiscount ? 25 : 0,
            finalPrice: isDiscount ? product.base_price * 0.75 : product.base_price
        }


        res.status(200).json({message: 'Success', product: normalizedProducts});

    } catch (err) {
        res.status(500).send({message: 'Eternal server error', error: err});
        console.error(err)
    }
}

module.exports = {getProducts, getProductById};