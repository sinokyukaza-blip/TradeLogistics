import { useState } from "react";
import Catalog from "./components/Catalog";
import Cart from "./components/Cart";
import Orders from "./components/Orders";
import Admin from "./components/Admin";
import {
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  Truck,
  Package,
  ArrowRight,
  ShieldCheck,
  Clock3,
  Headphones,
  ChevronRight
} from "lucide-react";
import "./App.css";

function App() {
  const [cart, setCart] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  };
  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="#">
          <span className="logo-icon"><Truck size={25} /></span>
          <span>TRADE<span className="yellow">LOGISTICS</span></span>
        </a>

        <nav className="nav">
          <a href="#">Головна</a>
          <a href="#catalog">Каталог</a>
          <a href="#delivery">Доставка</a>
          <a href="#contacts">Контакти</a>
        </nav>

        <button
          className="nav-orders"
          onClick={() => setShowOrders(true)}
        >
          Мої замовлення
        </button>

        <button
          className="nav-orders"
          onClick={() => setShowAdmin(true)}
        >
          Адмінпанель
        </button>

        <div className="header-actions">
          <button
            className="icon-button"
            onClick={() => {
              document.getElementById("catalog-search")?.focus();
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Search />
          </button>
          <button className="icon-button"><UserRound /></button>
          <button
            className="cart-button"
            onClick={() => {
              document.getElementById("shopping-cart")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <ShoppingCart size={19} />
            <span>
              Кошик ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </span>
          </button>
        </div>

        <button className="mobile-menu"><Menu /></button>
      </header>

      {showAdmin ? (
        <Admin onBack={() => setShowAdmin(false)} />
      ) : showOrders ? (
        <Orders onBack={() => setShowOrders(false)} />
      ) : (
        <>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <span></span>
              ТОРГІВЛЯ ТА ЛОГІСТИКА В ОДНОМУ МІСЦІ
            </div>

            <h1>
              Товари та доставка.
              <br />
              <span>Без зайвих турбот.</span>
            </h1>

            <p>
              Зручний онлайн-магазин товарів і послуг перевезення.
              Замовляйте необхідне та організовуйте доставку в одному місці.
            </p>

            <div className="hero-buttons">
              <a href="#catalog" className="primary-button">
                Перейти до каталогу <ArrowRight size={19} />
              </a>
              <a href="#delivery" className="secondary-button">
                Замовити перевезення
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>24/7</strong>
                <span>Онлайн-доступ</span>
              </div>
              <div>
                <strong>2 в 1</strong>
                <span>Торгівля та логістика</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Зручність замовлення</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>
            <div className="visual-card">
              <div className="visual-top">
                <span>TRADELOGISTICS</span>
                <Package size={22} />
              </div>
              <div className="visual-truck">
                <Truck size={150} strokeWidth={1.1} />
              </div>
              <div className="visual-bottom">
                <div>
                  <span>ВАШ ВАНТАЖ</span>
                  <strong>У НАДІЙНИХ РУКАХ</strong>
                </div>
                <ArrowRight size={25} />
              </div>
            </div>
            <div className="floating-tag">
              <Truck size={19} />
              <span>Доставка та перевезення</span>
            </div>
          </div>
        </section>

        <section className="advantages">
          <div className="advantage">
            <ShieldCheck />
            <div><strong>Надійність</strong><span>У кожному замовленні</span></div>
          </div>
          <div className="advantage">
            <Clock3 />
            <div><strong>Економія часу</strong><span>Зручне оформлення онлайн</span></div>
          </div>
          <div className="advantage">
            <Truck />
            <div><strong>Логістика</strong><span>Організація перевезень</span></div>
          </div>
          <div className="advantage">
            <Headphones />
            <div><strong>Підтримка</strong><span>Допомога з оформленням</span></div>
          </div>
        </section>

        <Catalog onAddToCart={addToCart} />
        <Cart
          cart={cart}
          setCart={setCart}
        />

        <section className="delivery-section" id="delivery">
          <div>
            <span className="section-label">ТРАНСПОРТНІ ПОСЛУГИ</span>
            <h2>Потрібно доставити вантаж?</h2>
            <p>Залиште заявку на перевезення та вкажіть основну інформацію про ваш вантаж.</p>
          </div>
          <a href="#contacts" className="primary-button">
            Залишити заявку <ArrowRight size={19} />
          </a>
        </section>
      </main>

      <footer id="contacts">
        <a className="logo" href="#">
          <span className="logo-icon"><Truck size={23} /></span>
          <span>TRADE<span className="yellow">LOGISTICS</span></span>
        </a>
        <span>© 2026 TradeLogistics. Усі права захищені.</span>
      </footer>
        </>
      )}
    </div>
  );
}

export default App;
