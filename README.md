# Cards Against Humanity - Headless Commerce + CMS

A full-stack recreation of a Cards Against Humanity style storefront using a headless architecture:

- `frontend` - Next.js 14 (App Router)
- `cms` - Payload CMS (Express + MongoDB)
- `backend` - Medusa v1 (PostgreSQL + Redis)

This repo is designed for local development on Windows and can be deployed service-by-service.

## Highlights

- Headless storefront with product listing, product detail, cart, account, and checkout pages.
- CMS-driven content (homepage, navigation, footer, product page settings).
- Medusa commerce backend with seeded CAH-style products.
- Two-way product sync:
  - Payload -> Medusa
  - Medusa -> Payload
- Runtime fallback strategy when CMS/Medusa are temporarily unavailable.
- Root-level scripts to run all services from one repo.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS, Framer Motion |
| CMS | Payload (`payload@^1.12.0`), Express, MongoDB |
| Commerce | Medusa (`@medusajs/medusa@^1.20.0`), PostgreSQL, Redis |
| Tooling | TypeScript, Nodemon, npm scripts |

## Repository Structure

```text
v2_assignmnet/
|- backend/      # Medusa backend
|- cms/          # Payload CMS app
|- frontend/     # Next.js storefront
|- package.json  # root scripts for monorepo-style workflow
`- README.md
```

## Core Features

### Storefront

- Homepage with hero, shop grid, about section, CTA banner.
- Product listing and product detail pages.
- Cart drawer and full cart page.
- Checkout flow (contact, shipping, payment session, order completion).
- Account login/register and profile pages.

### CMS

- Content globals for homepage, navigation, and footer.
- Product collection with media support.
- Sync hook on product create/update to push to Medusa.

### Commerce (Medusa)

- Product catalog with variants and prices.
- Manual payment and fulfillment providers for local testing.
- Seed data script using JSON seed file.

### Reliability Improvements

- Request timeouts for Payload and Medusa calls to avoid frontend hangs.
- Fallback product/content rendering when CMS is empty or unavailable.
- Local fallback About content included from CAH public history summary.

## API and Sync Flows

### Payload -> Medusa

- Hook: `cms/src/hooks/syncToMedusa.ts`
- Triggered by `afterChange` in `cms/src/collections/Products.ts`
- Calls Medusa route: `POST /store/sync/from-payload`

### Medusa -> Payload

- Subscriber: `backend/src/subscribers/product-updated.ts`
- Listens to Medusa product events
- Calls CMS route: `POST /api/sync/from-medusa`

### Frontend Revalidation Endpoint

- Route: `frontend/src/app/api/revalidate/route.ts`
- Revalidates relevant paths and tags.

## Prerequisites

- Node.js 18+
- Docker Desktop (recommended for local DB services)
- npm

## Quick Start (Windows)

Run all commands from:

`C:\internship_assignmnets\v2_assignmnet`

### 1) Start Infrastructure

```powershell
docker start cah-postgres
docker start cah-redis
docker start cah-mongo
```

If containers do not exist yet:

```powershell
docker run -d --name cah-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cah_medusa -p 5432:5432 postgres:15-alpine
docker run -d --name cah-redis -p 6379:6379 redis:7-alpine
docker run -d --name cah-mongo -p 27017:27017 mongo:7
```

### 2) One-Time Install + Data Setup

```powershell
npm run install:all
npm run migrate
npm run seed
```

### 3) Run the Apps (3 terminals)

Terminal A:

```powershell
npm run dev:backend
```

Terminal B:

```powershell
npm run dev:cms
```

Terminal C:

```powershell
npm run dev:frontend
```

### 4) Open URLs

- Frontend: `http://localhost:3000`
- CMS Admin: `http://localhost:3001/admin`
- Backend products API: `http://localhost:9000/store/products?limit=5`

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

## Root Scripts

Defined in `package.json` at repo root:

- `npm run install:all`
- `npm run migrate`
- `npm run seed`
- `npm run dev:backend`
- `npm run dev:cms`
- `npm run dev:frontend`
- `npm run build:backend`
- `npm run build:cms`
- `npm run build:frontend`

## Troubleshooting

### `EADDRINUSE` on `9000` or `3001`

Another process is already bound to that port.

```powershell
Get-NetTCPConnection -LocalPort 9000,3001 -State Listen -ErrorAction SilentlyContinue |
Select-Object -ExpandProperty OwningProcess -Unique |
ForEach-Object { Stop-Process -Id $_ -Force }
```

Then restart backend/CMS.

### Frontend looks unstyled (plain links/text)

This usually means wrong process on port `3000` or stale frontend instance.

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalPort,OwningProcess
```

Kill stale process and restart `npm run dev:frontend`.

### Frontend cannot load products (`Request timed out after 5000ms`)

Ensure backend is running and reachable:

```powershell
curl.exe "http://localhost:9000/store/products?limit=1"
```

If backend is down, start it with `npm run dev:backend`.

### CMS starts but homepage about text is blank

If CMS global fields are empty, frontend fallback content is used. You can also fill the `homepage` global in Payload Admin.

## Build Verification

Use these commands to validate each app:

```powershell
npm run build:backend
npm run build:cms
npm run build:frontend
```

## Notes

- This is an educational/assignment project and not affiliated with Cards Against Humanity LLC.
- Brand names and references remain property of their respective owners.

## License

Use according to your assignment/institution requirements.
