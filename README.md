# Chainex

A Node.js + Express + MongoDB app for warehouse inventory insights. It provides:

- Alerts when effective stock (available − damaged) falls below the reorder level
- Historical recommendations to help decide when to reorder
- Basic signup and login routes (with bcrypt) and sample read-only data endpoints


## Tech Stack

- Node.js, Express
- MongoDB, Mongoose
- bcrypt for password hashing
- Static frontend served from `public/`


## Project Structure

```
models/
  itemstockhistories.js
  itemstocks.js
  users.js
  warehouses.js
public/
  dashboard.html
  index.html
  main.js
  styles.css
server.js
README.md
```


## Prerequisites

- Node.js 18+
- A MongoDB database URI (replace the placeholder in `server.js` with your own)


## Setup

1) Install dependencies

```bash
npm install
```

2) Configure MongoDB connection

- In `server.js`, update the `uri` value to your database connection string.
- Optionally move secrets to environment variables and read them in `server.js`.

3) Start the server

```bash
npm start
```

By default the server runs on port `5000`. Static files in `public/` are served automatically.


## API Endpoints

Base URL: `http://localhost:5000`

- GET `/users`
  - Returns all users (read-only demo endpoint)

- GET `/warehouses`
  - Returns all warehouses

- GET `/itemstocks`
  - Returns all item stocks

- GET `/itemstockhistories`
  - Returns all item stock history rows

- POST `/signup`
  - Body: `{ username, email, password, confirmPassword }`
  - Validates required fields, email format, uniqueness; stores hashed password
  - Response: `{ message }` or `{ error }`

- POST `/login`
  - Body: `{ email, password }`
  - Verifies credentials; responds with user, warehouses the user belongs to, and related item stocks
  - Response:
    ```json
    {
      "message": "Login successful!",
      "user": { "_id": "...", "email": "...", "username": "..." },
      "warehouses": [ ... ],
      "itemStocksForUser": [ ... ]
    }
    ```

- GET `/alerts`
  - Query (optional): `warehouseIds` as comma-separated list, e.g. `?warehouseIds=ID1,ID2`
  - Returns an array of alert messages derived from item stock levels

- GET `/recommendations`
  - Query (optional): `warehouseIds` as comma-separated list
  - Returns an array of recommendation messages derived from historical stock data


## Using alerts and recommendations with your existing auth

If you already have your own login and signup flows, you can skip the provided `/signup` and `/login` and just consume the alerts and recommendations from this service.

Recommended integration:

1) Authenticate users in your app as usual.
2) Determine which warehouse IDs the user should have access to.
3) Call this server’s endpoints using those warehouse IDs to scope results.

Example (fetch from a frontend):

```javascript
// After your own login flow determines accessible warehouses
const baseUrl = 'http://localhost:5000';
const warehouseIds = ['W1', 'W2'];
const qs = warehouseIds.length ? `?warehouseIds=${warehouseIds.join(',')}` : '';

// Alerts
const alerts = await fetch(`${baseUrl}/alerts${qs}`).then(r => r.json());

// Recommendations
const recommendations = await fetch(`${baseUrl}/recommendations${qs}`).then(r => r.json());

// Display them in your UI as toasts, banners, or a dashboard widget
```

If you prefer to reuse the provided `/login` response, it includes `warehouses` for the user. You can map those to IDs and pass them to `/alerts` and `/recommendations`:

```javascript
const loginRes = await fetch(`${baseUrl}/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
}).then(r => r.json());

const warehouseIds = (loginRes.warehouses || []).map(w => w._id);
const qs = warehouseIds.length ? `?warehouseIds=${warehouseIds.join(',')}` : '';

const alerts = await fetch(`${baseUrl}/alerts${qs}`).then(r => r.json());
const recommendations = await fetch(`${baseUrl}/recommendations${qs}`).then(r => r.json());
```


## Frontend

- Open `public/index.html` or `public/dashboard.html` while the server is running.
- Customize `public/main.js` to fetch and render alerts/recommendations using the examples above.


## Notes

- Replace the sample MongoDB URI in `server.js` with your own credentials.
- Handle secrets securely (environment variables, vaults). Do not commit real credentials.
- The alerts and recommendations logic in `server.js` is provided as a starting point; adapt thresholds and business rules as needed.
