import { useState } from "react";
import { ArrowLeft, Package, ShoppingBag } from "lucide-react";

function Checkout({ cart, onBack, onOrderSubmit }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "",
    address: "",
    comment: ""
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    try {
      const savedOrders = JSON.parse(
        localStorage.getItem("tradelogistics_orders") || "[]"
      );

      const newOrder = {
        id: Math.max(0, ...savedOrders.map((order) => Number(order.id) || 0)) + 1,
        ...form,
        items: cart,
        total,
        status: "Нове",
        created_at: new Date().toISOString()
      };

      const updatedOrders = [...savedOrders, newOrder];

      localStorage.setItem(
        "tradelogistics_orders",
        JSON.stringify(updatedOrders)
      );

      onOrderSubmit(form, newOrder);
    } catch (error) {
      alert("Не вдалося оформити замовлення.");
    }
  };

  return (
    <section className="checkout-section">
      <button className="checkout-back" onClick={onBack}>
        <ArrowLeft size={18} />
        Повернутися до кошика
      </button>

      <div className="checkout-heading">
        <span className="section-label">ОФОРМЛЕННЯ ПОКУПКИ</span>
        <h2>Оформлення замовлення</h2>
        <p>Заповніть контактні дані та інформацію про доставку.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Контактна інформація</h3>

          <label>
            Ім'я та прізвище
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ваше ім'я"
              required
            />
          </label>

          <label>
            Номер телефону
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+380..."
              required
            />
          </label>

          <h3>Доставка</h3>

          <label>
            Місто
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Ваше місто"
              required
            />
          </label>

          <label>
            Адреса доставки
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Вулиця, будинок, квартира"
              required
            />
          </label>

          <label>
            Коментар до замовлення
            <textarea
              name="comment"
              value={form.comment}
              onChange={handleChange}
              placeholder="Додаткова інформація..."
              rows="4"
            />
          </label>

          <button type="submit" className="primary-button checkout-submit">
            Підтвердити замовлення
          </button>
        </form>

        <div className="checkout-summary">
          <div className="checkout-summary-heading">
            <ShoppingBag size={22} />
            <h3>Ваше замовлення</h3>
          </div>

          {cart.map((item) => (
            <div className="checkout-product" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>Кількість: {item.quantity}</span>
              </div>
              <strong>
                {(item.price * item.quantity).toLocaleString("uk-UA")} ₴
              </strong>
            </div>
          ))}

          <div className="checkout-total">
            <span>До сплати</span>
            <strong>{total.toLocaleString("uk-UA")} ₴</strong>
          </div>

          <div className="checkout-note">
            <Package size={18} />
            <span>Деталі доставки будуть узгоджені після оформлення.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
