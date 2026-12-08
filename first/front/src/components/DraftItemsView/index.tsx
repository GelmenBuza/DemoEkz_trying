import type {DraftItem} from "../../interfaces/draftItems.ts";
import * as React from "react";
import {useEffect} from "react";
import type {Product} from "../../interfaces/products.ts";
import productsApi from "../../services/productsApi.ts";
import type {Variant} from "../../interfaces/variants.ts";
import variantsApi from "../../services/variantsApi.ts";


export default function DraftItemsView({draftItems, setDraftItems, setOpenDraftMenu, handleConfirmOrder}: {
    draftItems: DraftItem[];
    setDraftItems: React.Dispatch<React.SetStateAction<DraftItem[]>>;
    setOpenDraftMenu: React.Dispatch<React.SetStateAction<boolean>>;
    handleConfirmOrder: () => void;
}) {
    const [product, setProduct] = React.useState<Product | null>(null);
    const [variants, setVariants] = React.useState<Variant[] | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (draftItems[0]) {
                const {product} = await productsApi.getProductById(draftItems[0].productId);
                const {variants} = await variantsApi.getAllVariants();

                setVariants(variants);
                setProduct(product);
            }
        }
        fetchData();
    }, []);

    if (!product && draftItems[0]) {
        return (
            <div>
                Загрузка...
            </div>
        );
    }

    return (
        <div className="modal-bg">
            <div className="panel" style={{'width': '50%', 'position': 'relative'}}>
                <button className="btn" style={{'position': 'absolute', 'top': '5px', 'right': '5px'}}
                        onClick={() => setOpenDraftMenu(false)}>Х
                </button>

                <h2>Черновик заказа</h2>
                <div style={{'display': 'flex', 'flexDirection': 'column', 'gap': '10px'}}>
                    {draftItems.length !== 0 ? (
                        <>
                            <p>Наименование - количество</p>
                            {
                                draftItems.map((item, index) => (
                                    <div key={`draft-item-${index}`}>
                                        <p>{product?.name}</p>
                                        {item.items.map((i, index) => {
                                            if (variants) {
                                                const v = variants.find(v => v.id === i.variantId)
                                                return (
                                                    <p>Вариант №{index + 1} - размер {v?.size ?? '-'} -
                                                        количество {i.quantity ?? '-'}</p>
                                                )
                                            }
                                        })}
                                    </div>
                                ))
                            }
                            <button className="btn btn-danger" onClick={() => setDraftItems([])}>Очистить корзину
                            </button>
                            <button className="btn btn-primary" onClick={() => handleConfirmOrder()}>Оформить заказ
                            </button>
                        </>
                    ) : (
                        <h3>Предметов нет</h3>
                    )}
                </div>
            </div>
        </div>
    )
}