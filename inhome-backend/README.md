# InHome Backend

Express 5 + PostgreSQL 16 (plain `pg`, raw SQL) + JWT API for **InHome.ma**.

## 1. Setup

1. Start PostgreSQL 16 from the repository root:
   ```bash
   docker compose up -d
   ```
2. Configure environment variables in `inhome-backend/.env` (copy from `.env.example` if needed).
3. Install dependencies, apply schema, and seed dev data:
   ```bash
   cd inhome-backend
   npm install
   npm run migrate
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Run the end-to-end smoke test (with server running):
   ```bash
   npm run smoke
   ```

## 2. Dev Seed Credentials

- **Client:** `0612345678` (`+212612345678`) / `password123`
- **Worker (Plomberie - Youssef):** `0661234567` (`+212661234567`) / `password123`

## 3. Connect `inhome-mobile` (Real Device on Same Wi-Fi)

In `inhome-mobile/.env`:
```env
EXPO_PUBLIC_USE_MOCKS=false
EXPO_PUBLIC_API_URL=http://<PC-LAN-IP>:3000/api
```
If Windows Firewall blocks port `3000` on your LAN, run in an Administrator PowerShell:
```powershell
New-NetFirewallRule -DisplayName "InHome Backend 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

## 4. API Endpoints (`/api`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health & DB check |
| `POST` | `/auth/register` | Public | Register client/worker |
| `POST` | `/auth/login` | Public | Login & get JWT |
| `GET` | `/auth/me` | JWT | Current user profile |
| `GET` | `/providers/nearby` | JWT | Online workers by Haversine distance |
| `POST` | `/bookings` | Client | Create booking |
| `GET` | `/bookings/mine` | JWT | My bookings (client/worker) |
| `GET` | `/bookings/nearby` | Worker | Nearby pending & assigned bookings |
| `GET` | `/bookings/:id` | JWT | Booking details (redacted for non-assigned workers) |
| `PATCH` | `/bookings/:id` | Client | Update proposed price (`PENDING`) |
| `PATCH` | `/bookings/:id/cancel` | JWT | Cancel booking |
| `PATCH` | `/bookings/:id/status` | JWT | Advance job status |
| `POST` | `/bookings/:id/location` | Worker | Update live GPS coordinates |
| `GET` | `/bookings/:id/location` | JWT | Read live GPS coordinates |
| `GET` | `/bookings/:id/messages` | JWT | List chat messages (`?since=`) |
| `POST` | `/bookings/:id/messages` | JWT | Send chat message |
| `GET` | `/bookings/:id/offers` | JWT | List offers for booking |
| `POST` | `/bookings/:id/offers` | Worker | Send/update offer |
| `POST` | `/offers/:id/accept` | Client | Accept offer (atomic transaction) |
| `POST` | `/ratings` | JWT | Submit rating after `COMPLETED` |
| `GET` | `/workers/me` | Worker | Worker profile |
| `PATCH` | `/workers/me` | JWT | Update worker profile / upgrade role |
| `PATCH` | `/workers/me/availability` | Worker | Toggle online status |
| `GET` | `/workers/me/earnings` | Worker | Earnings summary (`Africa/Casablanca`) |
| `POST` | `/ai/match` | JWT | Darija/French service matcher (v1 stub) |
| `POST` | `/ai/chat` | JWT | Assistant reply (v1 stub) |
| `POST` | `/uploads` | JWT | Multipart image upload (v1 stub) |
| `POST` | `/devices` | JWT | Register push token (v1 stub) |
