const {sequelize} = require("./database");
const {User, Category, Product, Order, Variant, OrderItem} = require("./models");
require("dotenv").config();

async function seed() {
    try {
        await sequelize.sync({force: true});

        await User.bulkCreate([
            {
                id: 1,
                login: "client1",
                fullName: "Иванов Алексей Сергеевич",
                role_code: "client",
                role_name: "Клиент",
            },
            {
                id: 2,
                login: "client2",
                fullName: "Смирнова Елена Дмитриевна",
                role_code: "client",
                role_name: "Клиент",
            },
            {
                id: 3,
                login: "manager1",
                fullName: "Петров Максим Андреевич",
                role_code: "manager",
                role_name: "Менеджер",
            },
            {
                id: 4,
                login: "admin1",
                fullName: "Козлова Ольга Викторовна",
                role_code: "admin",
                role_name: "Администратор",
            },
        ]);

        await Category.bulkCreate([
            {id: 1, name: "Кроссовки"},
            {id: 2, name: "Ботинки"},
            {id: 3, name: "Туфли"},
            {id: 4, name: "Сандалии"},
        ]);

        await Product.bulkCreate([
            {
                id: 1,
                categoryId: 1,
                name: "Кроссовки беговые AirRun",
                manufacturer_name: "StepPro",
                composition: "Сетка, полиуретан, EVA-подошва",
                description: "Лёгкие беговые кроссовки с амортизирующей подошвой для города и зала.",
                base_price: 5600,
                image: "/images/airrun.png",
                stock: 12,
                // discountPercent: 0,
            },
            {
                id: 2,
                categoryId: 2,
                name: "Ботинки зимние Nordic Boot",
                manufacturer_name: "Ralf Ringer",
                composition: "Натуральная кожа, натуральный мех, ТЭП",
                description: "Утеплённые зимние ботинки с противоскользящим протектором.",
                base_price: 11200,
                image: "/images/streetlow.png",
                stock: 3,
                // discountPercent: 0,
            },
            {
                id: 3,
                categoryId: 3,
                name: "Туфли Classic Derby",
                manufacturer_name: "Rieker",
                composition: "Натуральная кожа, текстильная подкладка",
                description: "Классические дерби для офиса и деловых встреч.",
                base_price: 7600,
                image: null,
                stock: 5,
                // discountPercent: 0,
            },
            {
                id: 4,
                categoryId: 1,
                name: "Кроссовки треккинговые Urban Trail",
                manufacturer_name: "Salomon",
                composition: "Мембрана Gore-Tex, синтетика, резина",
                description: "Влагозащитные кроссовки для пересечённой местности и походов.",
                base_price: 12800,
                image: "/images/track.png",
                stock: 9,
                // discountPercent: 0,
            },
            {
                id: 5,
                categoryId: 4,
                name: "Сандалии Breeze Comfort",
                manufacturer_name: "Rieker",
                composition: "Нубук, анатомическая стелька, полиуретан",
                description: "Летние сандалии с регулируемыми ремешками для длительных прогулок.",
                base_price: 4600,
                image: null,
                stock: 2,
                // discountPercent: 0,
            },
        ]);

        await Variant.bulkCreate([
            {id: 101, productId: 1, size: "40", quantity: 3},
            {id: 102, productId: 1, size: "41", quantity: 4},
            {id: 103, productId: 1, size: "42", quantity: 5},
            {id: 104, productId: 1, size: "43", quantity: 0},

            {id: 201, productId: 2, size: "41", quantity: 1},
            {id: 202, productId: 2, size: "42", quantity: 2},
            {id: 203, productId: 2, size: "43", quantity: 0},

            {id: 301, productId: 3, size: "40", quantity: 2},
            {id: 302, productId: 3, size: "42", quantity: 3},

            {id: 401, productId: 4, size: "39", quantity: 2},
            {id: 402, productId: 4, size: "40", quantity: 4},
            {id: 403, productId: 4, size: "41", quantity: 3},

            {id: 501, productId: 5, size: "38", quantity: 2},
            {id: 502, productId: 5, size: "39", quantity: 0},
        ]);

        await Order.bulkCreate([
            {
                id: 1,
                userId: 1,
                status: "completed",
                totalPrice: 17400, // 12800 + 4600
                totalCount: 2,
                createdAt: new Date("2026-11-15"),
            },
            {
                id: 2,
                userId: 2,
                status: "cancelled",
                totalPrice: 5600,
                totalCount: 1,
                createdAt: new Date("2026-11-12"),
            },

        ]);

        await OrderItem.bulkCreate([
            {
                id: 1001,
                orderId: 1,
                variantId: 402,
                productId: 4,
                quantity: 1,
                unit_price: 12800,
            },
            {
                id: 1002,
                orderId: 1,
                variantId: 501,
                productId: 5,
                quantity: 1,
                unit_price: 4600,
            },
            {
                id: 1003,
                orderId: 2,
                variantId: 101,
                productId: 1,
                quantity: 1,
                unit_price: 5600,
            },
            {
                id: 1004,
                orderId: 2,
                variantId: 401,
                productId: 4,
                quantity: 1,
                unit_price: 5600,
            },
        ]);

        console.log("Seed completed successfully");
    } catch (error) {
        console.error(error);
    } finally {
        await sequelize.close();
    }
}

seed();