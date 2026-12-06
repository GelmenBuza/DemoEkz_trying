import {useState} from "react";
import {v4 as uuidv4} from 'uuid'
import type {Product} from "../../interfaces/products.ts";
import type {User} from "../../interfaces/users.ts";
import * as React from "react";
import type {DraftItem} from "../../interfaces/draftItems.ts";
import type {Variant} from "../../interfaces/variants.ts";
import type {Category} from "../../interfaces/categories.ts";

export default function ProductDetail({product, user, setDraftItems, categories}: {
    product: Product,
    user: User | null,
    setDraftItems: React.Dispatch<React.SetStateAction<DraftItem[]>>;
    categories: Category[];
}) {
    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
    const [quantity, setQuantity] = useState(1);

    const handleVariantSelect = (variant: Variant) => {
        setSelectedVariant(variant);
        setQuantity(1);
    };

    const addDraftItem = () => {
        if (!selectedVariant) return;

        setDraftItems((prev) => {
            const newArr = prev.map((item) => {
                if (item.productId === product.id && item.variantId === selectedVariant.id) {
                    return {
                        ...item,
                        quantity: item.quantity + quantity
                    };
                }
                return item;
            });

            if (newArr.length === prev.length) {
                newArr.push({
                    id: uuidv4(),
                    variantId: selectedVariant.id,
                    productId: product.id,
                    productName: product.name,
                    manufacturerName: product.manufacturer_name,
                    variant: selectedVariant.size,
                    quantity: quantity,
                    unit_price: product.discountPercent ? product.finalPrice : product.base_price,
                });
            }

            return newArr;
        });

        setSelectedVariant(null);
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value) || 1;
        setQuantity(value > 0 ? value : 1);
    };

    const productCategoryName = categories.find((category) => category.id === product.categoryId)?.name ?? '-';

    return (
        <div className="panel detail-grid">
            <img src={product.image || './picture.png'} alt={product.name} className="detail-image"/>
            <div>
                <h1 className="product-title">{product.name}</h1>
                <p className="product-meta">Категория: {productCategoryName}</p>
                <p className="product-meta">Производитель: {product.manufacturer_name}</p>
                <p className="product-meta">Материалы: {product.composition}</p>
                <p className="product-meta">{product.description}</p>
                <p className="product-meta">Остаток: {product.stock}</p>
                <div className="product-price-col">
                    <span
                        className={product.discountPercent ? "price-old" : "price-current"}>{product.base_price}</span>
                    {product.discountPercent > 0 && <span className="price-current">{product.finalPrice}</span>}
                </div>
                <div className="size-buttons">
                    {product.variants.map(variant => (
                        <button
                            className={`size-btn ${selectedVariant?.id === variant.id ? 'active' : ''}`}
                            disabled={variant.quantity === 0}
                            key={variant.size}
                            onClick={() => handleVariantSelect(variant)}
                        >
                            {variant.size}
                        </button>
                    ))}
                </div>
            </div>
            {user && (
                <div className="order-section">
                    {selectedVariant && (
                        <div className="variant-selection">
                            <h3>Выбран вариант: {selectedVariant.size}</h3>
                            <div className="quantity-control">
                                <label htmlFor="quantity">Количество:</label>
                                <input
                                    type="number"
                                    id="quantity"
                                    min="1"
                                    value={quantity}
                                    onChange={handleQuantityChange}
                                    className="input"
                                />
                            </div>
                            <button
                                className="btn btn-primary"
                                onClick={addDraftItem}
                                disabled={selectedVariant.quantity < quantity}
                            >
                                Добавить в черновик заказа
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}