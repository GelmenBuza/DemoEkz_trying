import {useEffect, useState} from "react";
import {v4 as uuidv4} from 'uuid'
import type {Product} from "../../interfaces/products.ts";
import type {User} from "../../interfaces/users.ts";
import * as React from "react";
import type {DraftItem} from "../../interfaces/draftItems.ts";
import type {Variant} from "../../interfaces/variants.ts";
import type {Category} from "../../interfaces/categories.ts";
import productsApi from "../../services/productsApi.ts";
import categoriesApi from "../../services/categoriesApi.ts";
import type {Notice} from "../../interfaces/notice.ts";

export default function ProductDetail({selectedProductId, user, setDraftItems, setNotice}: {
    selectedProductId: number,
    user: User | null,
    setDraftItems: React.Dispatch<React.SetStateAction<DraftItem[]>>;
    setNotice: React.Dispatch<React.SetStateAction<Notice | null>>;
}) {
    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [product, setProduct] = useState<Product | null>(null);
    const [category, setCategory] = useState<Category | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!selectedProductId) return;
            const {product} = await productsApi.getProductById(selectedProductId);
            const {category} = await categoriesApi.getCategoryById(product.categoryId);

            setCategory(category);
            setProduct(product);
        }
        fetchProduct();
    }, []);

    if (!product) return (
        <div>
            Загрузка
        </div>
    )

    const handleVariantSelect = (variant: Variant) => {
        setSelectedVariant(variant);
        setQuantity(1);
    };

    const addDraftItem = () => {
        if (!selectedVariant) return;

        setDraftItems((prev) => {
                if (prev.length === 0) {
                    return [{
                        productId: product.id,
                        items: [{
                            variantId: selectedVariant.id,
                            quantity: quantity,
                        }]
                    }];
                }

                const existingProduct = prev[0]

                if (existingProduct.productId !== product.id) {
                    setNotice({
                        type: 'error',
                        title: "Заказ",
                        message: 'Вы можете добавить в корзину только один продукт, но несколько его вариантов'
                    })
                    return prev;
                }

                return prev.map((item) => {
                    const variantExists = item.items.some(v => v.variantId === selectedVariant.id);

                    if (variantExists) {
                        return {
                            ...item,
                            items: item.items.map(v => v.variantId === selectedVariant.id ? {
                                ...v,
                                quantity: v.quantity + quantity
                            } : v)
                        };
                    } else {
                        return {
                            ...item,
                            items: [...item.items, {variantId: selectedVariant.id, quantity: quantity}]
                        }
                    }

                });
            }
        )
        setSelectedVariant(null);
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value) || 1;
        setQuantity(value > 0 ? value : 1);
    };

    const productCategoryName = category?.name ?? '-';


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