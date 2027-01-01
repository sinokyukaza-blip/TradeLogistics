import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Package,
  X,
  Save,
  RefreshCw
} from "lucide-react";

const emptyForm = {
  name: "",
  category: "Інструменти",
  price: "",
  oldPrice: "",
  stock: true,
  icon: "package",
  description: ""
};

function Admin({ onBack }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  const loadProducts = () => {
    try {
      setLoading(true);
      setError("");

      const savedProducts = localStorage.getItem("tradelogistics_products");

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

      const products = savedProducts
        ? JSON.parse(savedProducts)
        : defaultProducts;

      if (!savedProducts) {
        localStorage.setItem("tradelogistics_products", JSON.stringify(defaultProducts));
      }

      setProducts(products);
    } catch {
      setError("Не вдалося завантажити товари");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      oldPrice: product.oldPrice == null ? "" : String(product.oldPrice),
      stock: product.stock,
      icon: product.icon || "package",
      description: product.description || ""
    });

    document.getElementById("admin-form")?.scrollIntoView({
      behavior: "smooth"
    });
  };


  const handleSubmit = (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice === "" ? null : Number(form.oldPrice)
    };

    try {
      setSaving(true);
      setError("");

      const updatedProducts = editingId
        ? products.map((product) =>
            product.id === editingId
              ? { ...payload, id: editingId }
              : product
          )
        : [...products, {
            ...payload,
            id: Math.max(0, ...products.map((product) => product.id)) + 1
          }];

      localStorage.setItem(
        "tradelogistics_products",
        JSON.stringify(updatedProducts)
      );

      setProducts(updatedProducts);
      resetForm();

      alert(editingId ? "Товар оновлено!" : "Товар додано!");
    } catch {
      setError("Не вдалося зберегти товар");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm("Ви дійсно хочете видалити цей товар?")) {
      return;
    }

    try {
      const updatedProducts = products.filter(
        (product) => product.id !== id
      );

      localStorage.setItem(
        "tradelogistics_products",
        JSON.stringify(updatedProducts)
      );

      setProducts(updatedProducts);
    } catch {
      setError("Не вдалося видалити товар");
    }
  };


  return (
    <section className="admin-section">
      <div className="admin-topbar">
        <button className="checkout-back" onClick={onBack}>
          <ArrowLeft size={18} />
          На головну
        </button>

        <button className="orders-refresh" onClick={loadProducts}>
          <RefreshCw size={16} />
          Оновити товари
        </button>
      </div>

      <div className="admin-heading">
        <span className="section-label">КЕРУВАННЯ МАГАЗИНОМ</span>
        <h2>Адміністративна панель</h2>
        <p>Додавайте, редагуйте та контролюйте товари магазину.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <Package />
          <span>Усього товарів</span>
          <strong>{products.length}</strong>
        </div>

        <div className="admin-stat">
          <Package />
          <span>У наявності</span>
          <strong>{products.filter((item) => item.stock).length}</strong>
        </div>

        <div className="admin-stat">
          <Package />
          <span>Немає в наявності</span>
          <strong>{products.filter((item) => !item.stock).length}</strong>
        </div>
      </div>

      <div className="admin-form-card" id="admin-form">
        <div className="admin-card-heading">
          <h3>{editingId ? "Редагування товару" : "Додавання товару"}</h3>
          {editingId && (
            <button className="admin-cancel" onClick={resetForm}>
              <X size={17} />
              Скасувати
            </button>
          )}
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Назва товару
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Назва товару"
              required
            />
          </label>

          <label>
            Категорія
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option>Інструменти</option>
              <option>Автотовари</option>
              <option>Пакування</option>
              <option>Зберігання</option>
            </select>
          </label>

          <label>
            Ціна (грн)
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Стара ціна (грн)
            <input
              name="oldPrice"
              type="number"
              min="0"
              step="0.01"
              value={form.oldPrice}
              onChange={handleChange}
              placeholder="Необов'язково"
            />
          </label>

          <label>
            Іконка
            <select name="icon" value={form.icon} onChange={handleChange}>
              <option value="package">Пакування</option>
              <option value="tools">Інструменти</option>
              <option value="car">Автотовари</option>
              <option value="box">Коробка</option>
              <option value="hand">Рукавички</option>
            </select>
          </label>

          <label>
            Опис
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Короткий опис товару"
            />
          </label>

          <label className="admin-stock-checkbox">
            <input
              type="checkbox"
              name="stock"
              checked={form.stock}
              onChange={handleChange}
            />
            Товар є в наявності
          </label>

          <button
            className="primary-button admin-submit"
            type="submit"
            disabled={saving}
          >
            <Save size={18} />
            {saving
              ? "Збереження..."
              : editingId
                ? "Зберегти зміни"
                : "Додати товар"}
          </button>
        </form>
      </div>

      <div className="admin-products-card">
        <h3>Каталог товарів</h3>

        {loading && <p>Завантаження товарів...</p>}
        {error && <p className="orders-error">{error}</p>}

        {!loading && products.map((product) => (
          <div className="admin-product-row" key={product.id}>
            <div className="admin-product-icon">
              <Package size={22} />
            </div>

            <div className="admin-product-info">
              <strong>{product.name}</strong>
              <span>{product.category}</span>
              <span>
                {product.price.toLocaleString("uk-UA")} ₴
                {product.oldPrice != null &&
                  ` · Стара ціна: ${product.oldPrice} ₴`}
              </span>
              <span className={product.stock ? "stock-yes" : "stock-no"}>
                {product.stock ? "У наявності" : "Немає в наявності"}
              </span>
            </div>

            <div className="admin-product-actions">
              <button
                className="admin-edit"
                onClick={() => handleEdit(product)}
                title="Редагувати"
              >
                <Pencil size={17} />
              </button>

              <button
                className="admin-delete"
                onClick={() => handleDelete(product.id)}
                title="Видалити"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}

        {!loading && products.length === 0 && (
          <p>Товарів поки немає.</p>
        )}
      </div>
    </section>
  );
}

export default Admin;
