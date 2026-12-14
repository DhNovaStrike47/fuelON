# FuelON Portal: Multi-Tenant B2B Order & Payment Reconciliation

A MERN portal where organisations place orders, generate invoices, record payments and reconcile balances, with role-based access.

- **Live app:** https://fuelon-beige.vercel.app/
- **API:** https://fuelon.onrender.com (free tier: the first request can take about a minute)
- **GitHub:** https://github.com/DhNovaStrike47/fuelON
- **Demo video (up to 2 min):** https://drive.google.com/file/d/13DwmT9YrS4WsLLme18QX9yla1z8ETc7R/view

## Screenshots

### Login
![Login page](screenshots/login.png)

### Orders
![Orders page](screenshots/orders.png)

### Payments
![Payments page](screenshots/payments.png)

### Reconciliation
![Reconciliation page](screenshots/reconciliation.png)

### Notification and audit logs
![Logs page](screenshots/logs.png)

## Features
- **Roles:** Platform Admin, Customer Admin and Team Member
- **Permissions:** `place_order`, `manage_invoice`, `record_payment`, checked on the server
- **Tenant isolation:** each organisation sees only its own data
- **Order workflow:** Pending → Approved → Invoiced, with itemised invoices
- **Payments:** UPI, NEFT, Cheque or Cash, with part payments, overpayment blocking and unique reference/UTR per organisation
- **Reconciliation:** Ordered → Invoiced → Paid → Balance Due
- **Filters and export:** organisation, status, user and date filters, with CSV export
- **Notifications:** sent on order placed, order approved and payment recorded, with status logged
- **Audit log:** permission changes, orders, invoices and payments

## Tech stack
React (Vite), Tailwind CSS, Node.js, Express, MongoDB (Mongoose), JWT, bcrypt

## Run locally
Needs Node.js 20.19+ or 22.12+ and MongoDB (local or Atlas).

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
ADMIN_EMAIL=admin@fuelon.test
ADMIN_PASSWORD=a_strong_password
WEBHOOK_URL=https://webhook.site/your-unique-id
```

Backend:

```bash
cd server
npm install
node seed.js
npm run dev
```

Frontend (second terminal):

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. ## Deployment
- **Backend (Render):** root `server`, build `npm install`, start `node seed.js && node server.js`, with the variables above set in the dashboard.
- **Frontend (Vercel):** root `client`, preset Vite. The production API URL is set in `client/src/api.js`, and `client/vercel.json` handles page refreshes.
- **Database:** MongoDB Atlas.

## How to use
Test logins are shared by email.

1. Log in as Platform Admin and create an organisation with its Customer Admin.
2. Log in as the Customer Admin, add team members and grant permissions.
3. Place an order, approve it and create the invoice.
4. Record a payment, then check Reconciliation and export the CSV.

## Design decisions
- The organisation ID comes from the logged-in user, never from the request body.
- Money is stored as integer paise to avoid rounding errors.
- The balance check and payment update happen in one database operation.
- A failed notification is logged and does not cancel the order or payment.

## Assumptions
- Orders are approved by the Customer Admin or a member with `manage_invoice`.
- One order produces one invoice.
- Notifications use a **webhook simulator**. Code for Meta's WhatsApp Cloud API is included but not tested.

## Known limitations
- Duplicate orders from a double click are blocked in the UI only, not by the API.
- Payment and invoice updates do not use a database transaction.
- There is no password reset or member removal.

## AI usage
I built this with help from Claude for code and debugging.

**AI mistake fixed:** the generated order form allowed duplicate orders on a double click. Testing showed two identical orders a second apart, and a submit lock was added.