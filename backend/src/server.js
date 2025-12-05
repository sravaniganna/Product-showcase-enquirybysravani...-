import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { db, initDb } from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Simple health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Helper for validation errors
function sendValidationError(res, message, details = {}) {
  return res.status(400).json({ error: message, details });
}

// GET /api/products?search=&category=&page=&limit=
app.get("/api/products", (req, res) => {
  const { search = "", category = "", page = "1", limit = "8" } = req.query;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.max(parseInt(limit, 10) || 8, 1);

  const params = [];
  let where = "WHERE 1=1";

  if (search) {
    where += " AND LOWER(name) LIKE ?";
    params.push(`%${search.toLowerCase()}%`);
  }
  if (category) {
    where += " AND category = ?";
    params.push(category);
  }

  const countQuery = `SELECT COUNT(*) as total FROM products ${where}`;
  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to count products" });
    }
    const total = countRow.total;
    const totalPages = Math.ceil(total / pageSize);
    const offset = (pageNum - 1) * pageSize;

    const dataQuery = `
      SELECT id, name, category, short_desc, price, image_url
      FROM products
      ${where}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    db.all(dataQuery, [...params, pageSize, offset], (err2, rows) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ error: "Failed to fetch products" });
      }
      res.json({
        data: rows,
        pagination: {
          page: pageNum,
          limit: pageSize,
          total,
          totalPages,
        },
      });
    });
  });
});

// GET /api/products/:id
app.get("/api/products/:id", (req, res) => {
  const { id } = req.params;
  db.get(
    "SELECT * FROM products WHERE id = ?",
    [id],
    (err, row) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to fetch product" });
      }
      if (!row) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(row);
    }
  );
});

// POST /api/enquiries
app.post("/api/enquiries", (req, res) => {
  const { product_id, name, email, phone, message } = req.body || {};
  if (!product_id) {
    return sendValidationError(res, "product_id is required");
  }
  if (!name || !name.trim()) {
    return sendValidationError(res, "Name is required", { field: "name" });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendValidationError(res, "Valid email is required", { field: "email" });
  }
  if (!message || !message.trim()) {
    return sendValidationError(res, "Message is required", { field: "message" });
  }

  const createdAt = new Date().toISOString();

  const sql = `
    INSERT INTO enquiries (product_id, name, email, phone, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(
    sql,
    [product_id, name.trim(), email.trim(), phone || null, message.trim(), createdAt],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to create enquiry" });
      }
      res.status(201).json({
        id: this.lastID,
        product_id,
        name,
        email,
        phone: phone || null,
        message,
        created_at: createdAt,
      });
    }
  );
});

// Simple token-based auth for admin endpoints (bonus)
function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (!process.env.ADMIN_TOKEN) {
    console.warn("ADMIN_TOKEN not set. Admin auth is disabled.");
    return next();
  }
  if (token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// GET /api/enquiries (admin)
app.get("/api/enquiries", requireAdmin, (req, res) => {
  const sql = `
    SELECT e.*, p.name as product_name
    FROM enquiries e
    LEFT JOIN products p ON e.product_id = p.id
    ORDER BY e.created_at DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to fetch enquiries" });
    }
    res.json(rows);
  });
});

// Serve frontend in production (optional)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendBuildPath = path.resolve(__dirname, "../../frontend/dist");

app.use(express.static(frontendBuildPath));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api")) return res.status(404).end();
  res.sendFile(path.join(frontendBuildPath, "index.html"));
});

// Start server after DB init
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to init DB", err);
    process.exit(1);
  });