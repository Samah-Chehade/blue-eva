# Blue Eva: Perfume Shop (CSCI426 Project, Phase 1 + Phase 2)

A full-stack web application for a perfume shop.

- **Frontend:** React (Vite) + react-router-dom + axios
- **Backend:** Node.js + Express REST API
- **Database:** MySQL (3 related tables)

Visitors can browse eight fragrances, filter them by category, open a detail page for each perfume
and send a message. People can **sign up and log in**. An **admin** can add, edit and delete perfumes
(buttons on the Collection and perfume pages, hidden from normal users).

## Features

| Feature | Who can use it |
|---|---|
| Browse the collection, filter by category, perfume detail page (`/product/:id`) | Everyone |
| Send a message from the Contact page (saved in MySQL) | Everyone (linked to the account if logged in) |
| Sign up / Log in / Log out | Everyone |
| Add a perfume (button on the Collection page), edit and delete a perfume (buttons on the perfume page) | **Admin only** (role-based access control) |

## Pages

| Page | Route |
|---|---|
| Home | `/` |
| About | `/about` |
| Collection | `/collection` |
| Product detail (dynamic page) | `/product/:id` |
| Contact | `/contact` |
| Login | `/login` |
| Sign up | `/signup` |

## Project structure

```
blue-eva-project/
├── database/
│   └── schema.sql            tables + sample data (8 perfumes + 1 admin)
├── backend/                  Node.js + Express API (port 5001)
│   ├── server.js             starts the server, CORS, routes, error handling
│   ├── db.js                 MySQL connection
│   ├── middleware/auth.js    verifyToken, requireAdmin, optionalAuth
│   ├── routes/               auth.js, products.js, messages.js
│   └── .env.example          copy to .env and fill in
├── frontend/                 React app (port 5173)
│   └── src/
│       ├── assets/           perfume photos + hero image
│       ├── api.js            all axios calls
│       ├── context/          AuthContext.jsx (who is logged in)
│       ├── components/       Navigation, Footer, ProductCard, ProductForm, ScrollToTop
│       ├── pages/            Home, About, Collection, ProductDetail, Contact, Login, Signup
│       ├── App.jsx           routes + loads the perfumes from the API
│       └── App.css           styles
└── docs/screenshots/
```

## Database design

Three tables. `messages.user_id` is a **foreign key** to `users.id`
(one user can write many messages; it is `NULL` for visitors who are not logged in).

```
users (id PK, name, email UNIQUE, password [bcrypt hash], role 'user'|'admin', created_at)
   │ 1
   │
   │ many
messages (id PK, user_id FK → users.id, name, email, message, created_at)

products (id PK, name, category, price50, price100, image, top_notes, heart_notes,
          base_notes, description, created_at)
```

## API

Base URL: `http://localhost:5001/api`

| Method | URL | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | public | Create a user account (role is always `user`) |
| POST | `/auth/login` | public | Returns a JWT token + user |
| GET | `/products` | public | All perfumes |
| GET | `/products/:id` | public | One perfume |
| POST | `/products` | admin | Add a perfume |
| PUT | `/products/:id` | admin | Edit a perfume |
| DELETE | `/products/:id` | admin | Delete a perfume |
| POST | `/messages` | public | Save a contact message |
| GET | `/messages` | admin | Read all messages |

Passwords are stored as bcrypt hashes. After login the server returns a token (JWT, valid 1 day);
the frontend sends it in the `Authorization: Bearer <token>` header. The backend checks the user's
role on every admin route (role-based access control). Inputs are validated on the server and errors
are returned as JSON with proper status codes (400, 401, 403, 404, 409, 500).

## Setup (run it locally)

Requirements: Node.js 18+, MySQL (for example XAMPP with phpMyAdmin).

### 1. Database

Start MySQL, then either:

- **phpMyAdmin:** open `http://localhost/phpmyadmin`, go to the **Import** tab and choose `database/schema.sql`, or
- **Terminal:** `mysql -u root < database/schema.sql`

This creates the `blue_eva` database, the tables, the 8 perfumes and the admin account.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # then open .env and set DB_PASSWORD (empty on default XAMPP)
npm run dev               # http://localhost:5001
```

You should see `Server running on http://localhost:5001` and `Connected to MySQL database!`.

### 3. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

> **Mac note:** port 5000 is used by AirPlay Receiver on macOS, that is why this project uses **5001**.
> Keep only ONE terminal running the backend and ONE running the frontend.

### Admin account (sample data)

| Email | Password |
|---|---|
| `admin@blueeva.com` | `Admin123` |

Change this password for any real deployment. Anyone who signs up gets the role `user`.

## Troubleshooting

| Message | Meaning |
|---|---|
| `Missing JWT_SECRET` | `backend/.env` does not exist. Run `cp .env.example .env` inside `backend/` |
| `EADDRINUSE ... 5001` | An old backend is still running. Close its terminal, or `lsof -i :5001 -sTCP:LISTEN` then `kill <PID>` |
| `Unknown database 'blue_eva'` | `database/schema.sql` was not executed yet |
| `Access denied for user 'root'` | Wrong `DB_PASSWORD` in `backend/.env` |
| Red banner "Cannot connect to the server" | The backend is not running, or `frontend/.env` points to another port. Restart the frontend after editing `.env` |

## Screenshots

| Home | Collection |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Collection](docs/screenshots/collection.png) |

| Product detail |
|---|
| ![Product detail](docs/screenshots/product.png) |

| About | Contact |
|---|---|
| ![About](docs/screenshots/about.png) | ![Contact](docs/screenshots/contact.png) |

| Login | Sign up |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Sign up](docs/screenshots/signup.png) |

| Mobile |
|---|
| ![Home on mobile](docs/screenshots/home-mobile.png) |

## Deployment

## Deployment

| Part | Host | Link |
|---|---|---|
| Frontend (React + Vite) | Vercel | https://blue-eva.vercel.app |
| Backend (Node + Express) and MySQL | Wasmer Edge | https://blue-eva-backend.wasmer.app |

- The frontend is built from the `frontend/` folder (Root Directory on Vercel) with
  `VITE_API_URL=https://blue-eva-backend.wasmer.app/api`.
- The backend runs from the root `package.json` (`npm start`). Variables: `DB_HOST`, `DB_PORT`, `DB_NAME`,
  `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `FRONTEND_URL` (allowed CORS origins).
- The hosted MySQL database uses the same tables and seed data as `database/schema.sql` (run without the `CREATE DATABASE` and `USE` lines).
- Demo accounts are listed in the section above.

## Credits

Course tutorials: *React Events, Hooks, useState, useEffect, useContext*; *JSON, React and Local Storage*;
*React Books App*; *React Forms*; *TaskFlow Full-Stack CRUD*; *Mobile Phones Full-Stack CRUD*;
Week 10 lecture *Databases & phpMyAdmin*. Product photos were generated with Flow AI.
Fonts: Cormorant Garamond and DM Sans (Google Fonts).
The backend (authentication, roles, API routes and database schema) was written with the help of Claude (Anthropic) and reviewed and tested by the student.
