const {DataTypes} = require('sequelize')
const {sequelize} = require('../database')

const User = sequelize.define('User', {
    login: {type: DataTypes.STRING, allowNull: false, unique: true},
    fullName: {type: DataTypes.STRING},
    role_code: {type: DataTypes.STRING},
    role_name: {type: DataTypes.STRING},
})

module.exports = {User}