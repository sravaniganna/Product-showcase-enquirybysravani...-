# Product Showcase & Enquiry

Small full‑stack app for browsing products and submitting enquiries.

## Tech stack

- Frontend: React + Vite (HTML, CSS, JavaScript)
- Backend: Node.js + Express
- Database: SQLite (file-based SQL DB)

## Run instructions

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # optional, edit if needed
npm start              # or: npm run dev
```

This will start the API on `http://localhost:5000`.

The first run will:

- create `database.sqlite` in the backend folder,
- create `products` and `enquiries` tables,
- seed sample products if table is empty.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

This starts Vite dev server at `http://localhost:5173` and proxies `/api` to the backend.

### 3. Build & serve frontend from backend (optional)

```bash
cd frontend
npm run build

cd ../backend
npm start
```

Backend serves files from `../frontend/dist`.

## API overview

### `GET /api/products?search=&category=&page=&limit=`

- Returns paginated list of products.
- Example response:

```json
{
  "data": [
    {
      "id": 1,
      "name": "Wireless Headphones",
      "category": "Electronics",
      "short_desc": "Noise-cancelling over-ear headphones.",
      "price": 4999,
      "image_url": "https://via.placeholder.com/300x200?text=Headphones"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 8,
    "total": 6,
    "totalPages": 1
  }
}
```

### `GET /api/products/:id`

Returns full product details.

### `POST /api/enquiries`

Creates an enquiry.

Body:

```json
{
  "product_id": 1,
  "name": "Test User",
  "email": "test@example.com",
  "phone": "9999999999",
  "message": "I want to know more"
}
```

### `GET /api/enquiries`

Lists all enquiries.

- If `ADMIN_TOKEN` is set in `.env`, send it as header:

`x-admin-token: <your-admin-token>`

## Database schema & seed

- `backend/schema.sql` — SQL for tables.
- `backend/seed.sql` — sample product data (same as in code seeding).

Tables:

- `products` — basic product fields.
- `enquiries` — links to `products` via `product_id`.

## Notes & improvements

With more time you could:

- Add authentication + admin UI for enquiries.
- Add image upload instead of external URLs.
- Add sorting, more filters, and server-side category list.
- Add tests for API endpoints and React components.