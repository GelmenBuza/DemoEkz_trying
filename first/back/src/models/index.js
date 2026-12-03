const {Category} = require("./Category");
const {Product} = require("./Product");
const {User} = require("./User");
const {Order} = require("./Order");
const {Variant} = require("./Variants");
const {OrderItem} = require("./OrderItem");

Category.hasMany(Product, {foreignKey: "categoryId", as: "products"});
Product.belongsTo(Category, {foreignKey: "categoryId", as: "category"});

Product.hasMany(Variant, {foreignKey: "productId", as: "variants"});
Variant.belongsTo(Product, {foreignKey: "productId", as: "product"});

User.hasMany(Order, {foreignKey: "userId", as: "orders"});
Order.belongsTo(User, {foreignKey: "userId", as: "user"});

Order.hasMany(OrderItem, {foreignKey: "orderId", as: "items"});
OrderItem.belongsTo(Order, {foreignKey: "orderId", as: "order"});

Variant.hasMany(OrderItem, {foreignKey: "variantId", as: "orderItems"});
OrderItem.belongsTo(Variant, {foreignKey: "variantId", as: "variant"});

Product.hasMany(OrderItem, {foreignKey: "productId", as: "orderItems"});
OrderItem.belongsTo(Product, {foreignKey: "productId", as: "product"});

module.exports = {Category, User, Product, Order, Variant, OrderItem};