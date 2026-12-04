const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const OrderItem = sequelize.define('OrderItem', {
    quantity: {type: DataTypes.INTEGER, min: 1},
    unit_price: {type: DataTypes.INTEGER, allowNull: false},
})

module.exports = {OrderItem};