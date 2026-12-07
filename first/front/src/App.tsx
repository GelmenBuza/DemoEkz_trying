import {useEffect, useState} from "react";
import rawMockData from "./data/mockData.json";
import './App.css'

import Header from './components/Header'
import NoticeBanner from './components/NoticeBanner'
import Login from './pages/Login'
import Catalog from './pages/Catalog'
import Detail from './pages/Detail'
import Orders from './pages/Orders'
import DraftItemsView from "./components/DraftItemsView";

import type {Product} from "./interfaces/products.ts";
import type {Order} from "./interfaces/orders.ts";
import type {User} from "./interfaces/users.ts";
import type {Notice} from "./interfaces/notice.ts";
import type {DraftItem} from "./interfaces/draftItems.ts";
import * as React from "react";
import type {InitialDataset} from "./interfaces/initialDataset.ts";
import authApi from "./services/authApi.ts";
import productsApi from "./services/productsApi.ts";

// Выберите ваш вариант: "variantA" (обувь) или "variantB" (спортинвентарь)
const ACTIVE_VARIANT = "variantA";
const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

const initialDataset: InitialDataset = rawMockData[ACTIVE_VARIANT];
const COMPANY_NAME = initialDataset.companyName;

const PAGE_TITLES = {
    catalog: `${COMPANY_NAME} — ${initialDataset.catalogTitle}`,
    detail: `${COMPANY_NAME} — Карточка товара`,
    login: `${COMPANY_NAME} — Авторизация`,
    orders: `${COMPANY_NAME} — Управление заказами`,
};

function loadInitialState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch {
        // Если данные в localStorage повреждены — используем стартовый mockData.json
    }

    return {
        // products: initialDataset.products,
        orders: initialDataset.orders,
    };
}

function loadUser() {
    try {
        const saved = localStorage.getItem('currentUser');
        console.log(saved);
        if (saved) {
            console.log('Load: ', JSON.parse(saved))
            return JSON.parse(saved);
        } else {
            throw new Error('Not Found');
        }
    } catch {
        return null
    }
}


export default function App() {
    const [initialState] = useState(loadInitialState);

    // Основные данные приложения (синхронизируются с localStorage)
    const [products, setProducts] = useState<Product[]>(initialState.products);
    const [orders, setOrders] = useState<Order[]>(initialState.orders);
    const users: User[] = initialDataset.users;
    const categories = initialDataset.categories;

    // Текущий авторизованный пользователь (null = Гость)
    const [user, setUser] = useState<User | null>(loadUser);
    const [loginInput, setLoginInput] = useState("");

    // Header
    const [openDraftMenu, setOpenDraftMenu] = useState(false)

    // Многоэкранная навигация: "catalog" | "detail" | "login" | "orders"
    const [screen, setScreen] = useState<"catalog" | "detail" | "login" | "orders">("catalog");
    const [prevScreen, setPrevScreen] = useState<"catalog" | "detail" | "login" | "orders">("catalog");
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    // Фильтры каталога (доступны авторизованному пользователю)
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState("all");
    const [sortBy, setSortBy] = useState("");

    // Черновик текущего заказа и клиент, на которого он оформляется
    const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
    const [targetClient, setTargetClient] = useState<User | null>(null);

    // Единое уведомление (type: "info" | "warning" | "error")
    const [notice, setNotice] = useState<Notice | null>(null);

    // 1. Динамический заголовок вкладки браузера
    useEffect(() => {
        document.title = PAGE_TITLES[screen] || COMPANY_NAME;
    }, [screen]);

    // 2. Сохранение товаров и заказов в localStorage при любых изменениях
    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({products, orders})
        );
    }, [products, orders]);

    useEffect(() => {
        localStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );
    }, [user]);

    useEffect(() => {
        const loadProducts = async () => {
            const {products} = await productsApi.getProducts();
            setProducts(products)
        }
        loadProducts()
    }, []);

    // Навигация между экранами с запоминанием предыдущего экрана для кнопки «Назад»
    const navigateTo = (nextScreen: "catalog" | "detail" | "login" | "orders") => {
        setPrevScreen(screen);
        setScreen(nextScreen);
    };

    const handleBack = () => {
        if (prevScreen && prevScreen !== screen) {
            setScreen(prevScreen);
        } else {
            setScreen("catalog");
        }
    };

    // Авторизация только по логину (без пароля)
    const [loginError, setLoginError] = useState<string | null>(null);

    const handleLogin = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoginError(null)

        const cleanedLogin = loginInput.trim();
        const res = await authApi.login(cleanedLogin)
        if (res.status === 404) {
            setLoginError('Пользователь не найден')
            return
        }
        console.log("login", res)

        const foundUser = res.user;

        setUser(foundUser);
        setTargetClient(foundUser);
        setLoginInput("");
        setScreen("catalog");
        setNotice({
            type: "info",
            title: "Вход выполнен",
            message: `Добро пожаловать, ${foundUser.fullName} (${foundUser.role_name}).`,
        });
    };

    // Выход из аккаунта и сброс фильтров
    const handleLogout = () => {
        setUser(null);
        setTargetClient(null);
        setDraftItems([]);
        setSearch("");
        setCategoryId("all");
        setSortBy("");
        setScreen("catalog");
    };

    // Подтверждение заказа (допишите списание остатков в массиве products)
    const handleConfirmOrder = () => {

        const orderOwner = targetClient || user;
        if (!orderOwner || draftItems.length === 0) {
            return;
        }

        for (const item of draftItems) {
            const product = products.find((p) => p.id === item.productId);
            const variant = product?.variants.find((v) => v.id === item.variantId);

            if (!variant || variant.quantity < item.quantity) {
                setNotice({
                    type: "error",
                    title: "Много товара",
                    message: `В заказе товара ${item.productName} больше чем в наличии, очистите корзину и выберите заново`,
                });
                return;
            }
        }

        const nextOrderId =
            orders.length > 0
                ? Math.max(...orders.map((order) => order.id)) + 1
                : 1;

        const newOrder: Order = {
            id: nextOrderId,
            userId: orderOwner.id,
            createdAt: new Date().toISOString().slice(0, 10),
            items: draftItems.map((item, index) => ({
                id: Date.now() + index,
                orderId: nextOrderId,
                variantId: item.variantId,
                productId: item.productId,
                quantity: item.quantity,
                unit_price: item.unit_price,
            })),
        };

        // TODO: обновите состояние products через setProducts(...),
        // уменьшив quantity у каждого заказанного варианта (variant_id)
        // на заказанное количество, чтобы остатки в каталоге пересчитались.

        setProducts((prev) =>
            prev.map((product) => {
                const hasOrderedItems = draftItems.some(
                    (item) => item.productId === product.id
                );
                if (!hasOrderedItems) return product;

                const stock = product.stock - draftItems.map((item) => {
                    if (item.productId === product.id) {
                        return item.quantity;
                    }
                    return 0;
                }).reduce((acc, item) => acc + item, 0)

                return {
                    ...product,
                    stock,
                    variants: product.variants.map((v) => {
                        const orderedItem = draftItems.find((item) => item.variantId === v.id);
                        if (!orderedItem) return v;

                        return {
                            ...v,
                            quantity: v.quantity - orderedItem.quantity,
                        };
                    }),
                };
            })
        );

        setOrders((prev) => [newOrder, ...prev]);
        setDraftItems([]);
        setTargetClient(user);
        setScreen("catalog");
        setNotice({
            type: "info",
            title: "Заказ оформлен",
            message: `Заказ №${newOrder.id} успешно сохранён.`,
        });
    };

    const canManageOrders =
        user !== null &&
        (user.role_code === "manager" || user.role_code === "admin");

    return (
        <div>
            <Header navigateTo={navigateTo} COMPANY_NAME={COMPANY_NAME} canManageOrders={canManageOrders} user={user}
                    handleLogout={handleLogout} setOpenDraftMenu={setOpenDraftMenu}/>
            {openDraftMenu && <DraftItemsView draftItems={draftItems} setDraftItems={setDraftItems}
                                              setOpenDraftMenu={setOpenDraftMenu}
                                              handleConfirmOrder={handleConfirmOrder}/>}
            <main className="container">
                {/* TODO: подключите компонент NoticeBanner для показа notice */}
                {notice && (
                    <NoticeBanner notice={notice} setNotice={setNotice}/>
                )}

                {/* Экран 1: Авторизация */}
                {screen === "login" && (
                    <Login handleBack={handleBack} handleLogin={handleLogin} loginInput={loginInput}
                           setLoginInput={setLoginInput} loginError={loginError}/>
                )}

                {/* Экран 2: Главный каталог */}
                {screen === "catalog" && (
                    <Catalog initialDataset={initialDataset} products={products} orders={orders} categories={categories}
                             user={user} navigateTo={navigateTo} setSelectedProductId={setSelectedProductId}/>
                )}

                {/* Экран 3: Карточка просмотра товара */}
                {screen === "detail" && categories && (
                    <Detail selectedProductId={selectedProductId} handleBack={handleBack} products={products}
                            orders={orders} user={user} setDraftItems={setDraftItems} categories={categories}/>
                )}

                {/* Экран 4: Управление заказами (Менеджер / Администратор) */}
                {screen === "orders" && canManageOrders && (
                    <Orders user={user} handleBack={handleBack} orders={orders} setOrders={setOrders}
                            products={products} setProducts={setProducts} users={users}/>
                )}
            </main>
        </div>
    );
}
