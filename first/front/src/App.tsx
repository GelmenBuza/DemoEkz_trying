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

import type {User} from "./interfaces/users.ts";
import type {Notice} from "./interfaces/notice.ts";
import type {DraftItem} from "./interfaces/draftItems.ts";
import * as React from "react";
import type {InitialDataset} from "./interfaces/initialDataset.ts";
import authApi from "./services/authApi.ts";

import loadUser from "./utils/loadUser.ts";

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


export default function App() {

    // Текущий авторизованный пользователь (null = Гость)
    const [user, setUser] = useState<User | null>(loadUser);
    const [loginInput, setLoginInput] = useState("");

    // Header
    const [openDraftMenu, setOpenDraftMenu] = useState(false)

    // Многоэкранная навигация: "catalog" | "detail" | "login" | "orders"
    const [screen, setScreen] = useState<"catalog" | "detail" | "login" | "orders">("catalog");
    const [prevScreen, setPrevScreen] = useState<"catalog" | "detail" | "login" | "orders">("catalog");
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    // Черновик текущего заказа и клиент, на которого он оформляется
    const [draftItems, setDraftItems] = useState<DraftItem[]>([]);

    // Единое уведомление (type: "info" | "warning" | "error")
    const [notice, setNotice] = useState<Notice | null>(null);

    // 1. Динамический заголовок вкладки браузера
    useEffect(() => {
        document.title = PAGE_TITLES[screen] || COMPANY_NAME;
    }, [screen]);

    // 2. Сохранение пользователя в localStorage при любых изменениях
    useEffect(() => {
        localStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );
    }, [user]);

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
        setDraftItems([]);
        setScreen("catalog");
    };

    return (
        <div>
            <Header navigateTo={navigateTo} COMPANY_NAME={COMPANY_NAME} user={user}
                    handleLogout={handleLogout} setOpenDraftMenu={setOpenDraftMenu}/>
            {openDraftMenu && user && <DraftItemsView draftItems={draftItems} setDraftItems={setDraftItems}
                                              setOpenDraftMenu={setOpenDraftMenu} user={user} setNotice={setNotice} setScreen={setScreen}/>}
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
                    <Catalog initialDataset={initialDataset} navigateTo={navigateTo}
                             setSelectedProductId={setSelectedProductId}/>
                )}

                {/* Экран 3: Карточка просмотра товара */}
                {screen === "detail" && (
                    <Detail selectedProductId={selectedProductId} handleBack={handleBack} user={user}
                            setDraftItems={setDraftItems} setNotice={setNotice}/>
                )}

                {/*/!* Экран 4: Управление заказами (Менеджер / Администратор) *!/*/}
                {screen === "orders" && user && (
                    <Orders user={user} handleBack={handleBack}/>
                )}
            </main>


        </div>
    );
}
