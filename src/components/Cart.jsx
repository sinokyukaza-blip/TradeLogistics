import { ShoppingCart, Plus, Minus, Trash2, Package } from "lucide-react";
import Checkout from "./Checkout";
import { useState } from "react";

function Cart({ cart, setCart }) {
  const updateQuantity = (id, change) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const [isCheckout, setIsCheckout] = useState(false);

  if (isCheckout) {
    return (
      <Checkout
        cart={cart}
        onBack={() => setIsCheckout(false)}
        onOrderSubmit={(form, result) => {
          alert(`Замовлення №${result.orderId} успішно збережено!`);
          setCart([]);
          setIsCheckout(false);
        }}
      />
    );
  }

  return (
    <section className="shopping-cart-section" id="shopping-cart">
      <div className="cart-heading">
        <div>
          <span className="section-label">ВАШЕ ЗАМОВЛЕННЯ</span>
          <h2>Кошик</h2>
        </div>
        <ShoppingCart size={30} />
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <Package size={48} />
          <h3>Ваш кошик порожній</h3>
          <p>Додайте товари з каталогу, щоб оформити замовлення.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-icon">
                  <Package size={30} />
                </div>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <span>{item.price.toLocaleString("uk-UA")} ₴ / шт.</span>
                </div>

                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.id, -1)}>
                    <Minus size={15} />
                  </button>
                  <strong>{item.quantity}</strong>
                  <button onClick={() => updateQuantity(item.id, 1)}>
                    <Plus size={15} />
                  </button>
                </div>

                <strong className="cart-item-total">
                  {(item.price * item.quantity).toLocaleString("uk-UA")} ₴
                </strong>

                <button
                  className="remove-item"
                  onClick={() => removeItem(item.id)}
                  aria-label="Видалити товар"
                >
                  <Trash2 size={19} />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div>
              <span>Загальна сума</span>
              <strong>{total.toLocaleString("uk-UA")} ₴</strong>
            </div>
            <button
              className="primary-button"
              onClick={() => setIsCheckout(true)}
            >
              Оформити замовлення
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default Cart;
