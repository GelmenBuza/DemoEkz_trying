import type {Product} from "../../interfaces/products.ts";
import type {Category} from "../../interfaces/categories.ts";

export default function ProductCard({product, handleClick, categories}: {
    product: Product,
    handleClick: Function,
    categories: Category[]
}) {
    if (categories === undefined) {
        console.error("Категории undefined в product card");
        return;
    }
    const productCategoryName = categories.find((category) => category.id === product.categoryId)?.name ?? '-'

    return (
        <div className={`product-card ${product.stock <= 3 && 'low-stock'}`} onClick={() => handleClick(product.id)}>
            <img src={product.image ? `${product.image}` : './picture.png'} alt={product.name} className='product-thumb'/>
            <div>
                <p className="product-title">{product.manufacturer_name} | {product.name}</p>
                <div className='product-meta'>
                    <span>{productCategoryName}</span>
                    <span>{product.stock > 5 ? 'много' : 'мало'}</span>
                    <span>{product.composition}</span>
                </div>
            </div>

            {
                product.discountPercent ?
                    (
                        <div className='product-price-col'>
                            <span className='price-old'>
                                {product.base_price}
                            </span>
                            <span className='price-current'>
                                {product.finalPrice}
                            </span>
                        </div>
                    )
                    :
                    (
                        <div className='product-price-col'>
                            <span className='price-current'>
                                {product.base_price}
                            </span>
                        </div>
                    )
            }

        </div>
    )
}