import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  Package,
  Wrench,
  Car,
  Hand,
  Box,
  SlidersHorizontal
} from "lucide-react";

const categories = [
  "Усі товари",
  "Інструменти",
  "Автотовари",
  "Пакування",
  "Зберігання"
];

const icons = {
  tools: Wrench,
  car: Car,
  package: Package,
  hand: Hand,
  box: Box
};

function Catalog({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Усі товари");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    const defaultProducts = [
      { id: 1, name: "Набір професійних інструментів", category: "Інструменти", price: 1999, oldPrice: 2499, stock: true, icon: "tools", description: "Універсальний набір для роботи" },
      { id: 2, name: "Автомобільний компресор", category: "Автотовари", price: 1199, oldPrice: null, stock: true, icon: "car", description: "Компактний компресор для авто" },
      { id: 3, name: "Стрейч-плівка", category: "Пакування", price: 185, oldPrice: null, stock: true, icon: "package", description: "Для пакування та транспортування" },
      { id: 4, name: "Картонна коробка", category: "Пакування", price: 45, oldPrice: null, stock: true, icon: "box", description: "Міцна коробка для вантажів" },
      { id: 5, name: "Робочі рукавички", category: "Інструменти", price: 120, oldPrice: null, stock: true, icon: "hand", description: "Захист рук під час роботи" },
      { id: 6, name: "Органайзер для автомобіля", category: "Автотовари", price: 390, oldPrice: 450, stock: false, icon: "car", description: "Зручне зберігання речей" },
      { id: 7, name: "Пластиковий контейнер", category: "Зберігання", price: 275, oldPrice: null, stock: true, icon: "box", description: "Контейнер для зберігання товарів" },
      { id: 8, name: "Електродриль", category: "Інструменти", price: 1890, oldPrice: 2190, stock: true, icon: "tools", description: "Електричний інструмент для роботи" }
    ];

    const savedProducts = localStorage.getItem("tradelogistics_products");

    setProducts(savedProducts ? JSON.parse(savedProducts) : defaultProducts);
    setLoading(false);
  }, []);


  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "Усі товари" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "cheap") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "expensive") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, search, category, sort]);

  return (
    <section className="catalog-section" id="catalog">
      <div className="catalog-header">
        <div>
          <span className="section-label">НАШ АСОРТИМЕНТ</span>
          <h2>Каталог товарів</h2>
          <p>Знайдіть усе необхідне для роботи та перевезень</p>
        </div>

        <div className="catalog-cart">
          <ShoppingCart size={20} />
          <span>Додавайте товари до кошика</span>
        </div>
      </div>

      <div className="catalog-toolbar">
        <div className="catalog-search">
          <Search size={19} />
          <input
            id="catalog-search"
            type="text"
            placeholder="Пошук товарів..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="catalog-sort">
          <SlidersHorizontal size={18} />
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="default">За замовчуванням</option>
            <option value="cheap">Спочатку дешевші</option>
            <option value="expensive">Спочатку дорожчі</option>
          </select>
        </div>
      </div>

      <div className="category-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={
              category === item ? "filter-button active" : "filter-button"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <p>Завантаження товарів...</p>}

      {error && <p className="orders-error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="catalog-results">
            Знайдено товарів: <strong>{filteredProducts.length}</strong>
          </div>

          <div className="products-grid">
            {filteredProducts.map((product) => {
              const Icon = icons[product.icon] || Package;

              return (
                <article className="product-card" key={product.id}>
                  <div className="product-image">
                    <span className="product-category">{product.category}</span>
                    <Icon size={76} strokeWidth={1.2} />

                    {product.oldPrice != null && (
                      <span className="discount-label">АКЦІЯ</span>
                    )}
                  </div>

                  <div className="product-info">
                    <span
                      className={
                        product.stock
                          ? "stock available"
                          : "stock unavailable"
                      }
                    >
                      {product.stock
                        ? "● В наявності"
                        : "● Немає в наявності"}
                    </span>

                    <h3>{product.name}</h3>
                    <p>{product.description}</p>

                    <div className="product-price">
                      <strong>
                        {product.price.toLocaleString("uk-UA")} ₴
                      </strong>

                      {product.oldPrice != null && (
                        <del>
                          {product.oldPrice.toLocaleString("uk-UA")} ₴
                        </del>
                      )}
                    </div>

                    <button
                      className="add-cart-button"
                      disabled={!product.stock}
                      onClick={() => onAddToCart(product)}
                    >
                      <ShoppingCart size={17} />
                      {product.stock ? "До кошика" : "Немає в наявності"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="empty-catalog">
              <Package size={40} />
              <h3>Товарів не знайдено</h3>
              <p>Спробуйте змінити пошуковий запит або категорію.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Catalog;
