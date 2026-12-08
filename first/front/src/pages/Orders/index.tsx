import OrdersView from '../../components/OrdersView'
import type {OrdersInterface} from "../../interfaces/ordersPage.ts";

export default function Orders({user, handleBack}: OrdersInterface) {

    return (
        <div className="panel">
            <div className="page-bar">
                <h1>Управление заказами ({user.role_name})</h1>
                <button
                    type="button"
                    className="btn"
                    onClick={handleBack}
                >
                    ← Назад
                </button>
            </div>
            {/* TODO: подключите компонент OrdersView */}
            <OrdersView user={user}/>
        </div>
    )
}