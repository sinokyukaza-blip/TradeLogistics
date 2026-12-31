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

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/products");

      if (!response.ok) {
        throw new Error("Не вдалося завантажити товари");
      }

      setProducts(await response.json());
    } catch (err) {
      setError(err.message);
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice === "" ? null : Number(form.oldPrice)
    };

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Не вдалося зберегти товар");
      }

      resetForm();
      await loadProducts();
      alert(editingId ? "Товар оновлено!" : "Товар додано!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Ви дійсно хочете видалити цей товар?")) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Не вдалося видалити товар");
      }

      await loadProducts();
    } catch (err) {
      setError(err.message);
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
