const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./inventory.db", (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log("Connected to SQLite database.");

    // Create categories table
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      )
    `);

    // Create products table
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category_id INTEGER,
        quantity INTEGER DEFAULT 0,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      )
    `);

    // Create transactions table
    db.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id TEXT,
        type TEXT CHECK(type IN ('IN','OUT')),
        quantity INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Tables created or verified.");
  } // Delete Category
  app.delete("/api/categories/:id", (req, res) => {
    const categoryId = req.params.id;

    db.run("DELETE FROM categories WHERE id = ?", [categoryId], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Category not found" });
      }

      res.json({ message: "Category deleted successfully" });
    });
  });
});

app.get("/", (req, res) => {
  res.send("Inventory API Running");
});

// Add Category
app.post("/api/categories", (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Category name is required" });
  }

  const sql = "INSERT INTO categories (name) VALUES (?)";

  db.run(sql, [name], function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      message: "Category added successfully",
      id: this.lastID,
    });
  });
});

// Add Product
app.post("/api/products", (req, res) => {
  const { id, name, category_id, quantity } = req.body;

  if (!id || !name) {
    return res.status(400).json({ error: "Product ID and Name are required" });
  }

  const sql = `
    INSERT INTO products (id, name, category_id, quantity)
    VALUES (?, ?, ?, ?)
  `;

  db.run(sql, [id, name, category_id || null, quantity || 0], function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      message: "Product added successfully",
      productId: id,
    });
  });
});

// Get Product by ID
app.get("/api/products/:id", (req, res) => {
  const productId = req.params.id;

  const sql = "SELECT * FROM products WHERE id = ?";

  db.get(sql, [productId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!row) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(row);
  });
});

// Stock IN
app.post("/api/stock/in", (req, res) => {
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity || quantity <= 0) {
    return res
      .status(400)
      .json({ error: "Valid product_id and quantity required" });
  }

  const updateSql = `
    UPDATE products
    SET quantity = quantity + ?
    WHERE id = ?
  `;

  db.run(updateSql, [quantity, product_id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Log transaction
    db.run(
      `INSERT INTO transactions (product_id, type, quantity) VALUES (?, 'IN', ?)`,
      [product_id, quantity],
    );

    res.json({ message: "Stock added successfully" });
  });
});

// Stock OUT
app.post("/api/stock/out", (req, res) => {
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity || quantity <= 0) {
    return res
      .status(400)
      .json({ error: "Valid product_id and quantity required" });
  }

  // First check current stock
  db.get(
    "SELECT quantity FROM products WHERE id = ?",
    [product_id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!row) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (row.quantity < quantity) {
        return res.status(400).json({ error: "Not enough stock available" });
      }

      // Update stock
      db.run(
        "UPDATE products SET quantity = quantity - ? WHERE id = ?",
        [quantity, product_id],
        function (err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          // Log transaction
          db.run(
            `INSERT INTO transactions (product_id, type, quantity) VALUES (?, 'OUT', ?)`,
            [product_id, quantity],
          );

          res.json({ message: "Stock deducted successfully" });
        },
      );
    },
  );
});

// Delete Category
app.delete("/api/categories/:id", (req, res) => {
  const categoryId = req.params.id;

  db.run("DELETE FROM categories WHERE id = ?", [categoryId], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ message: "Category deleted successfully" });
  });
  1437;
});

// Get All Products
app.get("/api/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get All Categories
app.get("/api/categories", (req, res) => {
  const sql = "SELECT * FROM categories";

  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(rows);
  });
});

// app.listen(5000, () => {
//   console.log("Server running on port 5000");
// });

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
