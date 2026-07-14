# Streamflix Server

Production-ready Express + MongoDB backend for the Streamflix clone. JWT access + refresh token auth, user accounts, kids/multi-profiles, and a titles API that powers the "Trending Now" carousel.

## Setup

```bash
cd streamflix-server
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your local or Atlas MongoDB connection string
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — generate strong random values, e.g. `openssl rand -hex 64`
- `CLIENT_ORIGIN` — your frontend's URL (e.g. `http://localhost:5173`)

Then:

```bash
npm run dev      # nodemon, auto-restarts on change
# or
npm start        # plain node, for production
```

Optional — seed a handful of sample titles so `/api/titles/trending` returns real-looking data immediately:

```bash
npm run seed          # insert sample titles
npm run seed:destroy  # remove all titles
```

Server boots on `http://localhost:5000` by default. Visit `http://localhost:5000/api/health` to confirm it's running.

## Project structure

```
streamflix-server/
├── server.js              # entry point: loads env, connects DB, starts HTTP server
├── app.js                 # Express app: middleware + route wiring
├── package.json
├── .env.example
├── config/
│   └── db.js               # mongoose connection
├── models/
│   ├── User.js              # auth, password hashing, refresh token storage
│   ├── Profile.js            # kids/multi-profile support
│   └── Title.js               # movies/shows, trendingRank powers the carousel
├── controllers/
│   ├── authController.js       # register, login, refresh, logout, me
│   ├── userController.js       # account update, password change, admin list
│   ├── profileController.js    # profile CRUD + "My List"
│   └── titleController.js      # browse, trending, admin CRUD
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── profileRoutes.js
│   └── titleRoutes.js
├── middleware/
│   ├── authMiddleware.js      # protect (JWT verify), authorize (role guard)
│   ├── errorMiddleware.js     # notFound + centralized error handler
│   ├── validateRequest.js     # express-validator result handler
│   └── rateLimiters.js        # authLimiter, apiLimiter
├── utils/
│   └── generateToken.js       # access/refresh token signing + cookie helpers
└── seed/
    └── seedTitles.js          # sample data matching the frontend carousel
```

## Auth model

- **Access token**: short-lived JWT (default 15m), returned in the JSON response body. Store it in memory/React state on the frontend and send it as `Authorization: Bearer <token>` on every protected request.
- **Refresh token**: longer-lived JWT (default 30d), set as an **httpOnly cookie** scoped to `/api/auth` — never exposed to JS. `POST /api/auth/refresh` reads it and issues a new access token (with rotation: the old refresh token is invalidated and a new one issued).
- Refresh tokens are stored **hashed** (SHA-256) on the user document, so logging out or changing password can revoke them server-side.
- CORS is configured with `credentials: true` so the cookie round-trips correctly — make sure your frontend's `fetch`/`axios` calls also send `credentials: 'include'`.

## API reference

All responses follow `{ success: boolean, message?, data?, errors?, meta? }`.

### Auth — `/api/auth`
| Method | Route | Access | Body |
|---|---|---|---|
| POST | `/register` | Public | `{ name, email, password }` |
| POST | `/login` | Public | `{ email, password }` |
| POST | `/refresh` | Public (needs refresh cookie) | — |
| POST | `/logout` | Public | — |
| GET | `/me` | Private | — |

### Users — `/api/users`
| Method | Route | Access | Body |
|---|---|---|---|
| PATCH | `/me` | Private | `{ name?, plan? }` |
| PATCH | `/me/password` | Private | `{ currentPassword, newPassword }` |
| DELETE | `/me` | Private | — (soft-deactivates) |
| GET | `/` | Admin | — (paginated: `?page=&limit=`) |

### Profiles — `/api/profiles`
| Method | Route | Access | Body |
|---|---|---|---|
| GET | `/` | Private | — |
| POST | `/` | Private | `{ name, avatarColor?, isKids?, maturityLimit? }` |
| PATCH | `/:id` | Private | any of the above fields |
| DELETE | `/:id` | Private | — |
| PATCH | `/:id/my-list` | Private | `{ titleId, action: 'add'|'remove' }` |

### Titles — `/api/titles`
| Method | Route | Access | Notes |
|---|---|---|---|
| GET | `/` | Public | `?search=&genre=&type=&page=&limit=` |
| GET | `/trending` | Public | powers the "Trending Now" carousel, sorted by `trendingRank` |
| GET | `/:id` | Public | — |
| POST | `/` | Admin | create a title |
| PATCH | `/:id` | Admin | update a title |
| DELETE | `/:id` | Admin | delete a title |

## Connecting to your existing React frontend

1. In your React app, wire the hero/FAQ `EmailCaptureForm` (or a new signup page) to `POST /api/auth/register`.
2. Wire "Sign In" to `POST /api/auth/login`. On success, store `data.accessToken` in React state (e.g. context) — **not** localStorage, to reduce XSS exposure — and keep the user signed in across reloads by calling `POST /api/auth/refresh` on app load (the httpOnly cookie makes this work silently).
3. Replace the hardcoded `trendingTitles` array in `TrendingCarousel.jsx` with a `fetch('/api/titles/trending')` call (use a Vite dev proxy or full URL + CORS).
4. Add an `Authorization: Bearer <accessToken>` header to any request that hits a `Private` route above.
5. Example fetch wrapper:

```js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function apiFetch(path, { token, ...options } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include', // send/receive the refresh-token cookie
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  })
  const body = await res.json()
  if (!res.ok) throw new Error(body.message || 'Request failed')
  return body
}
```

## Production checklist

- [ ] Set strong, unique `JWT_SECRET` / `JWT_REFRESH_SECRET` (never reuse the example values)
- [ ] Set `NODE_ENV=production` and `COOKIE_SECURE=true` (requires HTTPS)
- [ ] Restrict `CLIENT_ORIGIN` to your real deployed frontend domain(s)
- [ ] Use a managed MongoDB (Atlas) with IP allowlisting / VPC peering
- [ ] Put the server behind a reverse proxy (nginx) or platform load balancer that terminates TLS
- [ ] Consider adding request logging/monitoring (e.g. Sentry, Datadog) on top of the built-in morgan logs
- [ ] Review `express-rate-limit` thresholds for your expected traffic
