import express from "express";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, "../dist");
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: "100kb" }));

const db = new DatabaseSync("./server/tradelogistics.db");

const columns = db.prepare("PRAGMA table_info(orders)").all();

if (!columns.some((column) => column.name === "status")) {
  db.exec(`
    ALTER TABLE orders
    ADD COLUMN status TEXT NOT NULL DEFAULT 'Нове'
  `);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    comment TEXT,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    old_price REAL,
    stock INTEGER NOT NULL DEFAULT 1,
    icon TEXT,
    description TEXT
  )
`);

const productCount = db.prepare(
  "SELECT COUNT(*) AS count FROM products"
).get().count;

if (productCount === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products
    (id, name, category, price, old_price, stock, icon, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialProducts = [
    [1, "Набір професійних інструментів", "Інструменти", 2499, 2899, 1, "tools", "Універсальний набір для роботи"],
    [2, "Автомобільний компресор", "Автотовари", 1199, null, 1, "car", "Компактний компресор для авто"],
    [3, "Стрейч-плівка", "Пакування", 185, null, 1, "package", "Для пакування та транспортування"],
    [4, "Картонна коробка", "Пакування", 45, null, 1, "box", "Міцна коробка для вантажів"],
    [5, "Робочі рукавички", "Інструменти", 120, null, 1, "hand", "Захист рук під час роботи"],
    [6, "Органайзер для автомобіля", "Автотовари", 390, 450, 0, "car", "Зручне зберігання речей"],
    [7, "Пластиковий контейнер", "Зберігання", 275, null, 1, "box", "Контейнер для зберігання товарів"],
    [8, "Електродриль", "Інструменти", 1890, 2190, 1, "tools", "Електричний інструмент для роботи"]
  ];

  for (const product of initialProducts) {
    insertProduct.run(...product);
  }
}

app.get("/api/products", (req, res) => {
  const products = db.prepare(`
    SELECT
      id,
      name,
      category,
      price,
      old_price AS oldPrice,
      stock,
      icon,
      description
    FROM products
    ORDER BY id ASC
  `).all();

  res.json(products.map((product) => ({
    ...product,
    stock: Boolean(product.stock)
  })));
});

app.post("/api/products", (req, res) => {
  const { name, category, price, oldPrice, stock, icon, description } = req.body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof category !== "string" || !category.trim() ||
    !Number.isFinite(price) || price < 0 ||
    (oldPrice !== null && oldPrice !== undefined &&
      (!Number.isFinite(oldPrice) || oldPrice < 0))
  ) {
    return res.status(400).json({ error: "Перевірте дані товару" });
  }

  const result = db.prepare(`
    INSERT INTO products
    (name, category, price, old_price, stock, icon, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    name.trim(),
    category.trim(),
    price,
    oldPrice ?? null,
    stock === false ? 0 : 1,
    typeof icon === "string" ? icon : "package",
    typeof description === "string" ? description.trim() : ""
  );

  res.status(201).json({
    message: "Товар додано",
    id: Number(result.lastInsertRowid)
  });
});

app.put("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, category, price, oldPrice, stock, icon, description } = req.body;

  if (
    !Number.isInteger(id) || id <= 0 ||
    typeof name !== "string" || !name.trim() ||
    typeof category !== "string" || !category.trim() ||
    !Number.isFinite(price) || price < 0 ||
    (oldPrice !== null && oldPrice !== undefined &&
      (!Number.isFinite(oldPrice) || oldPrice < 0))
  ) {
    return res.status(400).json({ error: "Перевірте дані товару" });
  }

  const result = db.prepare(`
    UPDATE products
    SET name = ?, category = ?, price = ?, old_price = ?,
        stock = ?, icon = ?, description = ?
    WHERE id = ?
  `).run(
    name.trim(),
    category.trim(),
    price,
    oldPrice ?? null,
    stock === false ? 0 : 1,
    typeof icon === "string" ? icon : "package",
    typeof description === "string" ? description.trim() : "",
    id
  );

  if (result.changes === 0) {
    return res.status(404).json({ error: "Товар не знайдено" });
  }

  res.json({ message: "Товар оновлено" });
});

app.delete("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Некоректний ID товару" });
  }

  const result = db.prepare(
    "DELETE FROM products WHERE id = ?"
  ).run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Товар не знайдено" });
  }

  res.json({ message: "Товар видалено" });
});

app.get("/api/status", (req, res) => {
  res.json({ status: "ok", message: "TradeLogistics server is running" });
});

app.get("/api/orders", (req, res) => {
  const orders = db.prepare(`
    SELECT * FROM orders
    ORDER BY id DESC
  `).all();

  const result = orders.map((order) => ({
    ...order,
    items: JSON.parse(order.items)
  }));

  res.json(result);
});

app.patch("/api/orders/:id/status", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const allowedStatuses = ["Нове", "В обробці", "Виконано"];

  if (!Number.isInteger(id) || !allowedStatuses.includes(status)) {
    return res.status(400).json({
      error: "Некоректний статус або номер замовлення"
    });
  }

  const result = db.prepare(`
    UPDATE orders
    SET status = ?
    WHERE id = ?
  `).run(status, id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "Замовлення не знайдено"
    });
  }

  res.json({
    message: "Статус оновлено",
    status
  });
});

app.post("/api/orders", (req, res) => {
  const { name, phone, city, address, comment, items } = req.body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof phone !== "string" || !phone.trim() ||
    typeof city !== "string" || !city.trim() ||
    typeof address !== "string" || !address.trim() ||
    !Array.isArray(items) || items.length === 0
  ) {
    return res.status(400).json({
      error: "Перевірте заповнення обов'язкових полів"
    });
  }

  const validItems = items.every((item) =>
    item &&
    Number.isInteger(item.id) &&
    typeof item.name === "string" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );

  if (!validItems) {
    return res.status(400).json({
      error: "Некоректні дані товарів"
    });
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const statement = db.prepare(`
    INSERT INTO orders (name, phone, city, address, comment, items, total)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = statement.run(
    name.trim(),
    phone.trim(),
    city.trim(),
    address.trim(),
    typeof comment === "string" ? comment.trim() : "",
    JSON.stringify(items),
    total
  );

  res.status(201).json({
    message: "Замовлення збережено",
    orderId: Number(result.lastInsertRowid),
    total
  });
});

app.use(express.static(distPath));

app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) {
    return next();
  }

  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TradeLogistics server running on port ${PORT}`);
});
