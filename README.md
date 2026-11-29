# Premo – Online Electronics & Accessories Store

Premo is a full-stack e-commerce website with **180 products in 9 categories** (mobile phones, watches, audio, sound systems, charging, content creation, furniture, computer accessories and mobile accessories). Customers pay online by card, JazzCash or Easypaisa, or choose Cash on Delivery.

**Live demo:** https://premo-store.vercel.app *(replace with your own link after deployment)*

University project by **Abdul Hadi** (Roll No. 056,028) · Supervisor: **Abdullah**

---

## Features

**Customers**
- Home page with hero banner, advertisement carousel, category tiles, brands strip and a scrollable row for each category
- Real product photos, with a photo gallery on the product page
- Sign up and log in (JWT, encrypted passwords)
- Browse by category, search, filter by brand and price, sort
- Product page with specifications, stock status and reviews
- Cart and wishlist (saved in the browser)
- Checkout with delivery details
- Online payment: card, JazzCash, Easypaisa (sandbox), or Cash on Delivery
- Order tracking: Placed → Confirmed → Shipped → Delivered
- Order history, and reviews for products they bought
- Contact form, WhatsApp chat button on every page
- Help pages: About, Returns and Refunds, Privacy Policy, Terms and Conditions

**Admin**
- Dashboard: total sales, orders, today's sales, 6-month sales chart, best sellers, low-stock alerts
- Add, edit and delete products, and upload product photos
- Read and reply to customer messages (WhatsApp or email)
- Update order status
- View customers

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 18, React Router, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JSON Web Tokens, bcrypt |
| Payments | Signed payment-gateway flow (sandbox), ready for Safepay / JazzCash / Easypaisa |
| Version control | Git, GitHub, GitHub Actions |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
premo-store/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js    # Login and admin checks
│   ├── data/products.json    # The 180 products used by the seed script
│   ├── models/               # User, Product, Order, Message
│   ├── routes/               # auth, products, orders, payments, messages, admin
│   ├── utils/helpers.js
│   ├── seed.js               # Adds the 180 products + admin account
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, ProductCard…
│   │   ├── context/          # Login and cart state
│   │   ├── pages/            # Home, Shop, Product, Cart, Checkout…
│   │   │   ├── info/         # About, Contact, Returns, Privacy, Terms
│   │   │   └── admin/        # Admin panel (Dashboard, Products, Orders, Customers, Messages)
│   │   ├── store.js          # Shop contact details, categories, carousel offers
│   │   ├── api.js
│   │   └── App.jsx
│   ├── public/products/      # Product photos and drawn pictures
│   └── vercel.json
└── .github/workflows/ci.yml  # Automatic checks on every push
```

---

## 1. Run on your computer

You need **Node.js 18+** and a free **MongoDB Atlas** account.

**Backend**
```bash
cd backend
npm install
cp .env.example .env      # then open .env and add your MongoDB link and secrets
npm run seed              # adds the 180 products and the admin account
npm run dev               # API runs on http://localhost:5000
```

**Frontend** (in a second terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev               # website runs on http://localhost:5173
```

**Admin login:** the email and password you set as `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` (default `admin@premo.pk` / `admin123`). Change the password before going live.

## 2. How online payment works

1. Customer clicks **Pay** at checkout. The backend creates the order as *Pending Payment*.
2. The backend creates a signed, 15-minute payment session and sends the customer to the gateway page.
3. The customer enters card or wallet details **on the gateway page**, never on Premo.
4. The gateway sends the customer back with a signed result.
5. The backend checks the signature (HMAC-SHA256). Only then is the order marked **Paid** and stock reduced.

**Sandbox test details**

| Method | Approved | Declined |
| --- | --- | --- |
| Card | 4242 4242 4242 4242, any future expiry, any CVV | 4000 0000 0000 0002 |
| JazzCash / Easypaisa | Any 03XXXXXXXXX number, any MPIN except 0000 | MPIN 0000 |

To accept real money, open a merchant account with a gateway such as Safepay, JazzCash or Easypaisa, and replace the sandbox page in `backend/routes/payments.js` with their API, using their merchant keys in `.env`.

## 3. GitHub usage

**First upload**
```bash
git init
git add .
git commit -m "Initial commit: Premo store"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/premo-store.git
git push -u origin main
```

**Branching strategy**
- `main` – stable code that is live
- `develop` – features are combined and tested here
- `feature/...` – one branch per feature, e.g. `feature/payment`, `feature/admin-panel`

**Working on a feature**
```bash
git checkout develop
git checkout -b feature/wishlist
# ...write code...
git add .
git commit -m "Add wishlist page"
git push -u origin feature/wishlist
```
Then open a **Pull Request** on GitHub from `feature/wishlist` into `develop`, review it, and merge. When `develop` is stable, open a Pull Request from `develop` into `main`.

**Also used:** GitHub Issues for tasks and bugs, a GitHub Projects board (To Do / In Progress / Done), and GitHub Actions (`.github/workflows/ci.yml`) which builds the website and checks the backend on every push and pull request. `.env` files are in `.gitignore`, so passwords and keys are never uploaded.

## 4. Deployment

**Step 1 – Database (MongoDB Atlas)**
1. Create a free cluster at mongodb.com/atlas.
2. Under *Database Access*, add a user and password.
3. Under *Network Access*, allow `0.0.0.0/0` so Render can connect.
4. Copy the connection string into `MONGO_URI`.

**Step 2 – Backend (Render)**
1. On render.com, choose **New → Web Service** and connect your GitHub repo.
2. Root directory: `backend` · Build command: `npm install` · Start command: `npm start`.
3. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `PAYMENT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL` (your Vercel link), `BACKEND_URL` (your Render link).
4. Deploy, then run `npm run seed` once from Render's **Shell** tab.

**Step 3 – Frontend (Vercel)**
1. On vercel.com, choose **Add New → Project** and import the same repo.
2. Root directory: `frontend` · Framework: Vite.
3. Add environment variable `VITE_API_URL` = your Render backend link.
4. Deploy. `vercel.json` makes page links like `/shop` work on refresh.

**Step 4 – Connect them**
Put the Vercel link in Render's `FRONTEND_URL` and redeploy the backend.

**Automatic updates:** every `git push` to `main` makes Vercel and Render rebuild and publish the new version.

---

## Changing shop details

Phone, WhatsApp number, email, address and opening hours are in `frontend/src/store.js`. The carousel offers and the list of brands are in the same file.

## Future work
- Real payment gateway with merchant keys
- Order confirmation emails
- Product image upload (Cloudinary)
- Discount coupons and flash sales
