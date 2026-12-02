const {Sequelize} = require("sequelize");
const {config} = require("./config");


const sequelize = new Sequelize({
    dialect: "postgres",
    host: config.db_host,
    port: config.db_port,
    database: config.db_name,
    password: config.db_password,
    username: config.db_user,
})

module.exports = {sequelize};