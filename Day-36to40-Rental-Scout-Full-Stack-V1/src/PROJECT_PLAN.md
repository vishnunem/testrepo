MVP Scope
Keep it small:
Public users can browse rental listings.
Public users can open a listing detail page.
Users can sign up, login, and logout.
Logged-in users can save favorite listings.
Logged-in users can submit a rental request/inquiry.
Logged-in users can view their own dashboard.
Admin can create, update, and delete rental listings.
Avoid for now:
payments
real email
maps
complex filters
image uploads
advanced admin roles
Database Schema Plan
Use these tables:
users

- id
- name
- email
- password_hash
- role
- created_at
  listings
- id
- title
- location
- price
- bedrooms
- bathrooms
- description
- image_url
- is_available
- created_at
  favorites
- id
- user_id
- listing_id
- created_at
  requests
- id
- user_id
- listing_id
- message
- status
- created_at
  Simple relationship idea:
  One user can have many favorites.
  One user can submit many requests.
  One listing can be saved by many users.
  One listing can receive many requests.
  Backend Routes Plan
  Public routes:
  GET /api/health
  GET /api/listings
  GET /api/listings/:id
  Auth routes:
  POST /api/auth/signup
  POST /api/auth/login
  GET /api/auth/me
  POST /api/auth/logout
  Protected user routes:
  GET /api/favorites
  POST /api/favorites
  DELETE /api/favorites/:listingId

GET /api/requests
POST /api/requests
Simple admin routes:
POST /api/admin/listings
PUT /api/admin/listings/:id
DELETE /api/admin/listings/:id
GET /api/admin/requests
For Day 36, it is okay if admin is planned simply with role = 'admin'. Do not make a complex role system.
Frontend Pages Plan
Home / Listings Page

- show all rental listings from PostgreSQL

Listing Detail Page

- show one listing
- save favorite button
- submit request form

Signup Page

- create account

Login Page

- login user

Dashboard Page

- show saved listings
- show submitted requests

Admin Listings Page

- add listing
- edit listing
- delete listing
  User Stories
  Use these as your project guide:
  As a visitor, I want to browse rental listings so I can see available homes.

As a visitor, I want to view listing details so I can understand rent, location, and description.

As a user, I want to sign up and login so I can save my rental search.

As a logged-in user, I want to save favorite listings so I can compare them later.

As a logged-in user, I want to submit a request for a listing so I can show interest.

As a logged-in user, I want to view my dashboard so I can see my favorites and requests.

As an admin, I want to add rental listings so users can browse new rentals.

As an admin, I want to edit or delete listings so the rental data stays correct.

## Demo Checklist

- Browse rentals from PostgreSQL
- Click a rental and view details
- Signup and login
- Save a favorite
- Submit a rental request
- View dashboard favorites
- View dashboard requests
- Try admin add/update/delete listing
- Show validation/error message

## Run Instructions

1. Start PostgreSQL and make sure the rental scout database exists.
2. Run backend:

```bash
cd backend
node server.js
```

3. Run frontend:

```bash
cd src
npm run dev
```

4. Open the Vite URL in the browser.
