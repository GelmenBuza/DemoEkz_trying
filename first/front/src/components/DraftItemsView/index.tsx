import type {DraftItem} from "../../interfaces/draftItems.ts";
import * as React from "react";
import {useEffect} from "react";
import type {Product} from "../../interfaces/products.ts";
import productsApi from "../../services/productsApi.ts";
import type {Variant} from "../../interfaces/variants.ts";
import variantsApi from "../../services/variantsApi.ts";
import type {User} from "../../interfaces/users.ts";
import type {Notice} from "../../interfaces/notice.ts";
import ordersApi from "../../services/ordersApi.ts";


export default function DraftItemsView({draftItems, setDraftItems, setOpenDraftMenu, user, setNotice, setScreen}: {
    draftItems: DraftItem[];
    setDraftItems: React.Dispatch<React.SetStateAction<DraftItem[]>>;
    setOpenDraftMenu: React.Dispatch<React.SetStateAction<boolean>>;
    user: User;
    setNotice: React.Dispatch<React.SetStateAction<Notice | null>>;
    setScreen: React.Dispatch<React.SetStateAction<"catalog" | "detail" | "login" | "orders">>;
}) {
    const [product, setProduct] = React.useState<Product | null>(null);
    const [variants, setVariants] = React.useState<Variant[] | null>(null);
    const [error, setError] = React.useState<string>('');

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

    const handleConfirmOrder = async () => {

        if (!user || draftItems.length === 0) {
            return;
        }

        for (const item of draftItems[0].items) {

            const variant = product?.variants.find((v) => v.id === item.id);

            if (!variant || variant.quantity < item.quantity) {
                setNotice({
                    type: "error",
                    title: "Много товара",
                    message: `В заказе размера ${variant?.size} больше чем в наличии, очистите корзину и выберите заново`,
                });
                setError(`В заказе размера ${variant?.size} больше чем в наличии, очистите корзину и выберите заново`)
                return;
            }
        }

        const {order} = await ordersApi.createOrder(user.id, draftItems[0].productId, draftItems[0].items);


        setDraftItems([]);
        setScreen("catalog");
        setNotice({
            type: "info",
            title: "Заказ оформлен",
            message: `Заказ №${order.id} успешно сохранён.`,
        });
    };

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
                                                const v = variants.find(v => v.id === i.id)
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
                            {error && (
                                <div>
                                    <p>{error}</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <h3>Предметов нет</h3>
                    )}
                </div>
            </div>
        </div>
    )
}