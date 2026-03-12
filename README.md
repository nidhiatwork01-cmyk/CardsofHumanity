# Cards of Humanity

[![Node](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Medusa](https://img.shields.io/badge/Medusa-v1.20-2A7FFF)](https://medusajs.com/)
[![Payload](https://img.shields.io/badge/Payload-v1.12-000000)](https://payloadcms.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A full-stack, headless e-commerce project inspired by the Cards Against Humanity storefront style.

This repository contains three apps:

- `frontend` - Next.js 14 storefront
- `cms` - Payload CMS + Express + MongoDB
- `backend` - Medusa backend + PostgreSQL + Redis

## Table of Contents

- [What This Project Includes](#what-this-project-includes)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started (Windows)](#getting-started-windows)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Data Sync Flows](#data-sync-flows)
- [Troubleshooting](#troubleshooting)
- [Build Validation](#build-validation)
- [Notes](#notes)

## What This Project Includes

### Storefront

- Homepage (hero, shop grid, about section, CTA)
- Product listing page
- Product detail pages
- Cart drawer + cart page
- Checkout flow
- Account and profile pages

### CMS and Commerce Integration

- Payload product management
- Medusa product catalog and variants
- Two-way product sync:
  - Payload -> Medusa
  - Medusa -> Payload

### Stability and UX Improvements

- Fallback content when CMS data is empty
- Fallback product loading from Medusa when CMS products are unavailable
- Request timeout guards to avoid hanging pages
- Seed script compatibility fix for Medusa CLI
- Runtime fixes for common local issues (`EADDRINUSE`, stale processes, missing data)

## Architecture

```mermaid
flowchart LR
  A[Payload CMS] -->|Product hook| B[Medusa Backend]
  B -->|Product event subscriber| A
  C[Next.js Frontend] -->|Content fetch| A
  C -->|Commerce fetch| B
  D[(MongoDB)] --- A
  E[(PostgreSQL)] --- B
  F[(Redis)] --- B
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS, Framer Motion |
| CMS | Payload `^1.12.0`, Express, Mongoose |
| Commerce | Medusa `^1.20.0`, PostgreSQL, Redis |
| Language | TypeScript |
| Local Infra | Docker (Postgres, Redis, MongoDB) |

## Repository Structure

```text
v2_assignmnet/
|- backend/
|  |- src/
|  |  |- api/routes/sync/
|  |  |- subscribers/
|  |  `- scripts/
|- cms/
|  |- src/
|  |  |- api/
|  |  |- collections/
|  |  |- hooks/
|  |  `- globals/
|- frontend/
|  |- src/
|  |  |- app/
|  |  |- components/
|  |  |- context/
|  |  `- lib/
|- package.json
`- README.md
```

## Getting Started (Windows)

Run commands from:

`C:\internship_assignmnets\v2_assignmnet`

### 1) Start local infrastructure

If containers already exist:

```powershell
docker start cah-postgres
docker start cah-redis
docker start cah-mongo
```

If you need to create containers for the first time:

```powershell
docker run -d --name cah-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cah_medusa -p 5432:5432 postgres:15-alpine
docker run -d --name cah-redis -p 6379:6379 redis:7-alpine
docker run -d --name cah-mongo -p 27017:27017 mongo:7
```

### 2) One-time setup

```powershell
npm run install:all
npm run migrate
npm run seed
```

### 3) Run apps (three terminals)

Terminal 1:

```powershell
npm run dev:backend
```

Terminal 2:

```powershell
npm run dev:cms
```

Terminal 3:

```powershell
npm run dev:frontend
```

### 4) Open local URLs

- Frontend: `http://localhost:3000`
- CMS Admin: `http://localhost:3001/admin`
- Backend API test: `http://localhost:9000/store/products?limit=5`

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cah_medusa
REDIS_URL=redis://localhost:6379
JWT_SECRET=change_me
COOKIE_SECRET=change_me
STORE_CORS=http://localhost:3000
ADMIN_CORS=http://localhost:7001
PAYLOAD_CMS_URL=http://localhost:3001
PAYLOAD_SYNC_SECRET=change_me_shared_sync_secret
PORT=9000
NODE_ENV=development
```

### CMS (`cms/.env`)

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cah-cms
PAYLOAD_SECRET=change_me_long_random_string
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3001
MEDUSA_BACKEND_URL=http://localhost:9000
MEDUSA_SYNC_SECRET=change_me_shared_sync_secret
PORT=3001
CORS_ORIGIN=http://localhost:3000
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3001
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_test_placeholder
REVALIDATION_SECRET=change_me
```

## Available Scripts

Root `package.json` scripts:

| Script | Purpose |
|---|---|
| `npm run install:all` | Install dependencies in backend, cms, and frontend |
| `npm run migrate` | Run Medusa DB migrations |
| `npm run seed` | Seed Medusa products from JSON |
| `npm run dev:backend` | Start Medusa in dev mode |
| `npm run dev:cms` | Start Payload CMS in dev mode |
| `npm run dev:frontend` | Start Next.js frontend |
| `npm run build:backend` | Build backend TS |
| `npm run build:cms` | Build CMS TS |
| `npm run build:frontend` | Build frontend |

## Data Sync Flows

### Payload -> Medusa

- Hook file: `cms/src/hooks/syncToMedusa.ts`
- Trigger source: `cms/src/collections/Products.ts` (`afterChange`)
- Target endpoint: `POST /store/sync/from-payload` on backend

### Medusa -> Payload

- Subscriber file: `backend/src/subscribers/product-updated.ts`
- Event source: `product.created`, `product.updated`
- Target endpoint: `POST /api/sync/from-medusa` on CMS

## Troubleshooting

### `EADDRINUSE` on ports `3000`, `3001`, or `9000`

Port already has another process bound. Kill listeners and restart.

```powershell
Get-NetTCPConnection -LocalPort 3000,3001,9000 -State Listen -ErrorAction SilentlyContinue |
Select-Object -ExpandProperty OwningProcess -Unique |
ForEach-Object { Stop-Process -Id $_ -Force }
```

### Frontend shows plain unstyled page

This usually means the wrong process is serving `localhost:3000` or stale frontend cache.

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen
Remove-Item -Recurse -Force .\frontend\.next -ErrorAction SilentlyContinue
npm run dev:frontend
```

### Frontend cannot fetch products (`Request timed out after 5000ms`)

Ensure backend is running:

```powershell
curl.exe "http://localhost:9000/store/products?limit=1"
```

If no response, restart backend:

```powershell
npm run dev:backend
```

### CMS starts but About text is missing

If CMS homepage fields are empty, fallback content is now applied automatically. You can also set the homepage global in Payload Admin.

## Build Validation

```powershell
npm run build:backend
npm run build:cms
npm run build:frontend
```

## Notes

- This is an educational project inspired by the CAH style and workflow.
- It is not affiliated with Cards Against Humanity LLC.
- Brand names remain property of their owners.

## License

Use according to your assignment or institutional guidelines.
