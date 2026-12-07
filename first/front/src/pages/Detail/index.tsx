// import {catalogLogic} from "../../uttils/catalogLogic.ts";
import ProductDetail from '../../components/ProductDetail'
import type {DetailInterface} from "../../interfaces/detailPage.ts";
import {useEffect, useState} from "react";
import type {Product} from "../../interfaces/products.ts";
import productsApi from "../../services/productsApi.ts";

export default function Detail({
                                   selectedProductId,
                                   handleBack,
                                   user,
                                   setDraftItems,
                                   setNotice,
                               }: DetailInterface) {

    if (!selectedProductId) return;

    return (
        <div className="panel">
            <div className="page-bar">
                <h1>Карточка товара (ID: {selectedProductId})</h1>
                <button
                    type="button"
                    className="btn"
                    onClick={handleBack}
                >
                    ← Назад
                </button>
            </div>
            {/* TODO: подключите компонент ProductDetailView */}
            <ProductDetail selectedProductId={selectedProductId} user={user} setDraftItems={setDraftItems} setNotice={setNotice}/>
        </div>
    )
}