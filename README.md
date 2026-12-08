# SwiftParcel Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set A)**  
**Repository:** `itue301-exam-24dce010-A`

A full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) courier booking and tracking platform where customers book and track parcels, delivery agents manage parcel statuses and hub availability, and frequently read hub data is cached in memory while SMS notifications run asynchronously via Node.js `EventEmitter`.

---

## Project Structure

```
itue301-exam-24dce010-A/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── config/db.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB is running locally on `127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Create `backend/.env` based on `.env.example`:
   ```env
   PORT=5001
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_key
   ```
3. Seed initial hubs (4 hubs, including 1 with `isOperational: false`) and test accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   **Seeded Test Credentials:**
   - **Customer:** `customer@swiftparcel.com` / `customer123`
   - **Agent:** `agent@swiftparcel.com` / `agent123`

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The Express API runs at `http://localhost:5001/api/v1`.

### Frontend
1. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5001/api/v1
   ```
2. Start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured using `npm run build` (`vite build`) in `/frontend`:

| Build Configuration | Main JS Bundle File | Main Bundle Size (Raw) | Main Bundle Size (Gzip) | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- | :--- | :--- |
| **Before Lazy Loading** (eager import) | `dist/assets/index-D55R8MBw.js` | `274.79 kB` | `86.90 kB` | None (bundled into main) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `dist/assets/index-DO__87wy.js` | `275.67 kB` | `87.29 kB` | `dist/assets/AgentPanel-D0Iv-Nnn.js` (`0.54 kB`, gzip `0.38 kB`) |

`AgentPanel` is split into its own chunk and only downloaded over the network when `/agent` is visited.

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

The SwiftParcel API exposes noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth/login`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia control links in responses, which would be required for Level 3.

---

## Task 5: Caching Performance & Scaling Analysis

### (b) `GET /api/v1/hubs` Cache Response-Time Evidence

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| **1** | `25.33` | `12.25` |
| **2** | `14.12` | `12.91` |
| **3** | `13.97` | `12.40` |
| **Average** | **`17.81 ms`** | **`12.52 ms`** |

Cache hits are faster and more consistent than misses because `node-cache` serves the serialized hub list directly from RAM, bypassing MongoDB query execution and network round-trip overhead.

### (c) Event-Driven Async Processing Log Evidence

```text
[NOTIFY] start 2026-12-08T08:06:39.025Z - Sending SMS for SP1796717199020760 to Mumbai (customer@swiftparcel.com)
[POST] /api/v1/parcels 201 9 ms
[NOTIFY] done 2026-12-08T08:06:41.034Z - SMS notification sent for SP1796717199020760
```
`POST /api/v1/parcels` responds with `201` in `9 ms`, while the 2-second SMS notification completes asynchronously afterward.

### (d) Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because both store state in a single process's memory, violating stateless service design. An agent's `PATCH /api/v1/hubs/:id` only invalidates the `node-cache` on the instance that handled the request, leaving the other two instances serving stale hub data; similarly, `EventEmitter` events only execute on the originating instance and are lost if that process crashes. To make the backend stateless, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a distributed message queue/broker such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka**.
