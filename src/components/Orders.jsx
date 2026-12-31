
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  CheckCircle2
} from "lucide-react";

function Orders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/orders");

      if (!response.ok) {
        throw new Error("Не вдалося завантажити замовлення");
      }

      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdating(id);

      const response = await fetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Не вдалося змінити статус");
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === id ? { ...order, status } : order
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(null);
    }
  };

  const getStatusClass = (status) => {
    if (status === "Виконано") return "completed";
    if (status === "В обробці") return "processing";
    return "new";
  };

  return (
    <section className="orders-section">
      <div className="orders-topbar">
        <button className="checkout-back" onClick={onBack}>
          <ArrowLeft size={18} />
          На головну
        </button>

        <button className="orders-refresh" onClick={loadOrders}>
          <RefreshCw size={16} />
          Оновити
        </button>
      </div>

      <div className="orders-heading">
        <span className="section-label">ІСТОРІЯ ПОКУПОК</span>
        <h2>Мої замовлення</h2>
        <p>Усі оформлені замовлення в одному місці.</p>
      </div>

      {loading && <p>Завантаження замовлень...</p>}

      {error && <p className="orders-error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty">
          <Package size={42} />
          <h3>Замовлень поки немає</h3>
          <p>Оформіть першу покупку в нашому каталозі.</p>
          <button className="primary-button" onClick={onBack}>
            <ShoppingBag size={18} />
            Перейти до каталогу
          </button>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <div>
                  <span className="order-number">
                    Замовлення №{order.id}
                  </span>
                  <p>{order.created_at}</p>
                </div>

                <strong className="order-total">
                  {order.total.toLocaleString("uk-UA")} ₴
                </strong>
              </div>

              <div className="order-status-row">
                <span className={`order-status ${getStatusClass(order.status)}`}>
                  {order.status === "Виконано" ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <Truck size={15} />
                  )}
                  {order.status || "Нове"}
                </span>

                <select
                  className="order-status-select"
                  value={order.status || "Нове"}
                  disabled={updating === order.id}
                  onChange={(event) =>
                    updateStatus(order.id, event.target.value)
                  }
                >
                  <option value="Нове">Нове</option>
                  <option value="В обробці">В обробці</option>
                  <option value="Виконано">Виконано</option>
                </select>
              </div>

              <div className="order-card-info">
                <h4>Інформація про отримувача</h4>
                <p><b>Ім'я:</b> {order.name}</p>
                <p><b>Телефон:</b> {order.phone}</p>
                <p><b>Місто:</b> {order.city}</p>
                <p><b>Адреса:</b> {order.address}</p>
              </div>

              <div className="order-card-products">
                <h4>Замовлені товари</h4>

                {order.items.map((item, index) => (
                  <div
                    className="order-product"
                    key={`${item.id}-${index}`}
                  >
                    <span>{item.name} × {item.quantity}</span>
                    <strong>
                      {(item.price * item.quantity).toLocaleString("uk-UA")} ₴
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="orders-bottom">
        <button className="primary-button" onClick={onBack}>
          <ShoppingBag size={18} />
          Повернутися до каталогу
        </button>
      </div>
    </section>
  );
}

export default Orders;
