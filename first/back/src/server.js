const express = require("express");
const cors = require("cors");
const {config} = require("./config");
const {sequelize} = require("./database");
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/ordersRoutes");
const productsRoutes = require("./routes/productsRoutes");
const variantsRoutes = require("./routes/variantsRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express()

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cors({origin: config.front_url, credentials: true}))

app.get('/health', (_req, res) => {
    res.status(200).json({status: 'ok', timestamp: new Date().toISOString()});
});

app.use('/api/auth', authRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/variants', variantsRoutes)
app.use('/api/users', userRoutes)

const startServer = async () => {
    try {
        await sequelize.authenticate();

        app.listen(config.port, () => {
            console.log(`Server started on http://localhost:${config.port}`);
        })
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

startServer();