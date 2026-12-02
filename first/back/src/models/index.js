const {Category} = require("./Category");
const {Product} = require("./Product");
const {User} = require("./User");
const {Order} = require("./Order");
const {Variant} = require("./Variants");

Category.hasMany(Product, { foreignKey: "categoryId", as: "products" });
Product.belongsTo(Category, { foreignKey: "categoryId", as: "category" });

Product.hasMany(Variant, { foreignKey: "productId", as: "variants" });
Variant.belongsTo(Product, { foreignKey: "productId", as: "product" });

User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });

module.exports = { Category, User, Product, Order, Variant };