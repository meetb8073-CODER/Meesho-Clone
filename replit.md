# Meesho Clone

## Overview

A full-stack, mobile-first e-commerce platform inspired by Meesho. Supports three user types: Buyers, Sellers, and Admins.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, Tailwind CSS, Zustand, React Query, Recharts, Framer Motion
- **Backend**: Express 5 (Node.js)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── meesho-clone/       # React + Vite frontend (served at /)
│   └── api-server/         # Express API server (served at /api)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
└── scripts/
    └── src/seed.ts         # Database seed script
```

## Features

### Buyer Features
- Home page with hero banner, category grid, featured products
- Product listing with filters (category, price, sort)
- Product detail with images, reviews, ratings, variants
- Cart management (add, remove, update quantity)
- Checkout with address management and payment methods
- Order history and order status tracking
- User profile and address book

### Seller Features
- Seller dashboard with stats (revenue, orders, products)
- Product management (CRUD)
- Order management for seller's items

### Admin Features
- Admin dashboard with platform stats
- User management (view all, change roles)
- Product management (approve/reject/feature)
- Category management

## Auth

Session-based auth using in-memory token store with Bearer tokens.
Login credentials from seed:
- Admin: admin@meesho.com / admin123
- Seller: seller1@meesho.com / seller123
- Buyer: buyer@meesho.com / buyer123

## API Routes

All routes under `/api/`:
- `POST /auth/register` — register user
- `POST /auth/login` — login
- `GET /auth/me` — current user
- `GET /categories` — list categories
- `GET /products` — list products (with filters)
- `GET /products/:id` — product detail
- `POST /products` — create product (seller)
- `GET /cart` — get cart
- `POST /cart` — add to cart
- `GET /orders` — user orders
- `POST /orders` — place order
- `GET /products/:id/reviews` — reviews
- `GET /seller/dashboard` — seller stats
- `GET /admin/dashboard` — admin stats
- `GET /admin/users` — admin user management

## Database Schema

Tables: users, addresses, categories, products, reviews, orders, order_items, cart_items

## Running

- Frontend: `pnpm --filter @workspace/meesho-clone run dev`
- Backend: `pnpm --filter @workspace/api-server run dev`
- Seed data: `pnpm --filter @workspace/scripts run seed`
- DB push: `pnpm --filter @workspace/db run push`
