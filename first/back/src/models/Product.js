const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const Product = sequelize.define('Product', {
    name: {type: DataTypes.STRING},
    manufacturer_name: {type: DataTypes.STRING},
    composition: {type: DataTypes.STRING},
    description: {type: DataTypes.STRING},
    base_price: {
        type: DataTypes.INTEGER, validate: {
            min: 0
        }
    },
    image: {type: DataTypes.STRING, allowNull: true},
    stock: {
        type: DataTypes.INTEGER, validate: {
            min: 0
        }
    },
    // discountPercent: {type: DataTypes.INTEGER, allowNull: false},
})

module.exports = {Product}