const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const Order = sequelize.define('Order', {
    status: {type: DataTypes.STRING, defaultValue: 'new'},
    totalPrice: {type: DataTypes.INTEGER},
    totalCount: {type: DataTypes.INTEGER, validate: {
        min: 1
        }},
    createdAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
})

module.exports = {Order}