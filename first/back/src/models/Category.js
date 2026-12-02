const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const Category = sequelize.define('Category', {
    name: {type: DataTypes.STRING},
})

module.exports = {Category}