import ProductCard from '../../components/ProductCard'
// import {catalogLogic} from "../../uttils/catalogLogic.ts";
import {useEffect, useState} from 'react'
import type {CatalogInterface} from '../../interfaces/catalogPage.ts'
import productsApi from "../../services/productsApi.ts";
import type {Product} from "../../interfaces/products.ts";
import categoriesApi from "../../services/categoriesApi.ts";
import type {Category} from "../../interfaces/categories.ts";
import type {User} from "../../interfaces/users.ts";
import loadUser from "../../utils/loadUser.ts";

export default function Catalog({
                                    initialDataset,
                                    navigateTo,
                                    setSelectedProductId
                                }: CatalogInterface) {
    const [search, setSearch] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [sort, setSort] = useState('')
    const [user, setUser] = useState<User | null>(loadUser);


    // const [isLoading, setIsLoading] = useState(true)

    const [products, setProducts] = useState<Product[] | null>(null)
    const [categories, setCategories] = useState<Category[] | null>(null)

    useEffect(() => {
        const fetchCategories = async () => {
            const {categories} = await categoriesApi.getCategories();
            setCategories(categories);
        }
        fetchCategories()
    }, []);

    useEffect(() => {

        const timeoutId = setTimeout(async () => {
            const fetchFilteredProducts = async () => {
                const {products} = await productsApi.getProducts({search, categoryId, sort});
                setProducts(products);
            }
            fetchFilteredProducts();
        }, 300)
        return () => {
            clearTimeout(timeoutId);
        }

    }, [search, categoryId, sort]);

    if (categories === null) {
        return;
    }
    if (products === null) {
        return;
    }

    const categoriesArr = [{id: -1, name: 'Все категории'}, ...categories]


    function handleClick(id: number) {
        setSelectedProductId(id)
        navigateTo('detail')
    }

    return (
        <div>
            <div className="page-bar">
                <h1>{initialDataset.catalogTitle}</h1>
            </div>
            {user !== null && (
                <div className='filters-bar'>
                    <input className='input' onChange={(e) => setSearch(e.target.value)} value={search}
                           placeholder="Поиск по названию"/>

                    <select name="" className="select" onChange={(e) => setCategoryId(e.target.value)}>
                        {categoriesArr.map((category, index) => (
                            <option key={index}
                                    value={category.id}>{category.name}</option>
                        ))}
                    </select>

                    <select name="" className="select" onChange={e => setSort(e.target.value)}>
                        <option value="">Без сортировки</option>
                        <option value="price_asc">По убыванию</option>
                        <option value="price_desc">По возрастанию</option>
                    </select>
                </div>
            )}


            <div className="catalog-list">
                {products
                    .map((product) => (
                        <ProductCard key={product.id} product={product} categories={categories} handleClick={handleClick}/>))}
            </div>
        </div>
    )
}