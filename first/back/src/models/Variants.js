const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const Variant = sequelize.define('Variant', {
    size: {type: DataTypes.INTEGER},
    quantity: {type: DataTypes.INTEGER},
})

module.exports = {Variant}