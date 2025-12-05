import sqlite3 from "sqlite3";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbFile = process.env.DB_FILE || path.resolve(__dirname, "../database.sqlite");

export const db = new sqlite3.Database(dbFile);

export function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("PRAGMA foreign_keys = ON");

      db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          short_desc TEXT NOT NULL,
          long_desc TEXT NOT NULL,
          price REAL NOT NULL,
          image_url TEXT,
          created_at TEXT NOT NULL
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS enquiries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          message TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) {
          return reject(err);
        }

        // Seed products if table is empty
        db.get("SELECT COUNT(*) AS count FROM products", (err2, row) => {
          if (err2) return reject(err2);
          if (row.count > 0) return resolve();

          const now = new Date().toISOString();
          const products = [
            {
              name: "Wireless Headphones",
              category: "Electronics",
              short_desc: "Noise-cancelling over-ear headphones.",
              long_desc: "Comfortable wireless headphones with active noise cancellation, 30-hour battery life, and quick charge support.",
              price: 4999,
              image_url: "https://via.placeholder.com/300x200?text=Headphones",
            },
            {
              name: "Smartwatch Pro",
              category: "Wearables",
              short_desc: "Fitness tracking smartwatch.",
              long_desc: "Water-resistant smartwatch with heart rate monitor, GPS, sleep tracking, and smartphone notifications.",
              price: 6999,
              image_url: "https://via.placeholder.com/300x200?text=Smartwatch",
            },
            {
              name: "4K LED Monitor",
              category: "Electronics",
              short_desc: "27-inch 4K UHD display.",
              long_desc: "Crisp 4K resolution monitor with slim bezels, HDR support, and ergonomic stand (tilt, swivel, height).",
              price: 15999,
              image_url: "https://via.placeholder.com/300x200?text=Monitor",
            },
            {
              name: "Bluetooth Speaker",
              category: "Audio",
              short_desc: "Portable wireless speaker.",
              long_desc: "Compact Bluetooth speaker with deep bass, 12-hour battery life, and splash-proof design.",
              price: 2499,
              image_url: "https://via.placeholder.com/300x200?text=Speaker",
            },
            {
              name: "Gaming Mouse",
              category: "Accessories",
              short_desc: "Ergonomic RGB gaming mouse.",
              long_desc: "High-precision sensor, customizable DPI, and programmable buttons for serious gamers.",
              price: 1999,
              image_url: "https://via.placeholder.com/300x200?text=Mouse",
            },
            {
              name: "Mechanical Keyboard",
              category: "Accessories",
              short_desc: "Backlit mechanical keyboard.",
              long_desc: "Tactile mechanical keys with customizable RGB lighting and detachable wrist rest.",
              price: 3499,
              image_url: "https://via.placeholder.com/300x200?text=Keyboard",
            }
          ];

          const stmt = db.prepare(`
            INSERT INTO products (name, category, short_desc, long_desc, price, image_url, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);

          for (const p of products) {
            stmt.run(p.name, p.category, p.short_desc, p.long_desc, p.price, p.image_url, now);
          }
          stmt.finalize((err3) => {
            if (err3) return reject(err3);
            resolve();
          });
        });
      });
    });
  });
}