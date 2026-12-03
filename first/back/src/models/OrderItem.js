const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const OrderItem = sequelize.define('OrderItem', {
    quantity: {type: DataTypes.INTEGER, min: 1}
})

module.exports = {OrderItem};