require('dotenv/config');

const config = {
    port: Number(process.env.PORT),
    db_name: process.env.DB_NAME,
    db_port: Number(process.env.DB_PORT),
    db_password: process.env.DB_PASSWORD,
    db_host: process.env.DB_HOST,
    db_user: process.env.DB_USER,
    front_url: process.env.FRONTEND_URL,
}

module.exports = {config}