# LeaseNest - Property Rental Management System

CSSE4103 Full Stack Web Development assignment.
**Developer:** Alwaleed Khalid Al Ghawi | **ID:** 26S21114 | **Section:** 1

LeaseNest helps a property manager keep track of **properties** and the **leases** (rental agreements) of their tenants.

**Stack:** MongoDB (Atlas) · Express · React (Vite) · Node.js · Redux Toolkit · Reactstrap · Docker

## Project structure

```
leasenest/
├── server/              Express + MongoDB API   (GitHub repo 1)
│   ├── config/          database connection
│   ├── models/          User, Property, Lease
│   ├── controllers/     logic for auth, properties, leases
│   ├── routes/          API routes
│   ├── middleware/      login check (JWT)
│   ├── utils/           lease calculation, error helper
│   ├── seed.js          adds sample data
│   └── .env             PORT, MONGO_URI, STUDENT_ID, JWT_SECRET
├── client/              React app                (GitHub repo 2)
│   └── src/
│       ├── pages/       Login, Properties, PropertyForm, Leases, LeaseForm, About
│       ├── components/  Navbar, PropertyCard, ProtectedRoute, Footer
│       ├── slices/      Redux Toolkit slices (auth, properties, leases)
│       ├── utils/       distance, lease calculation, formatting
│       └── tests/       React Testing Library tests
└── docker-compose.yml   runs server + client together
```

## Before you start (one time)

1. Install **Node.js 20 or newer** (https://nodejs.org).
2. In MongoDB Atlas go to **Network Access -> Add IP Address -> 0.0.0.0/0** and wait until it is Active.
3. The connection string, student ID and port are already in `server/.env`.

## Run it (without Docker)

Open **two terminals** in the project folder.

**Terminal 1 - server**
```
cd server
npm install
npm run seed      # adds 6 properties, 5 leases and a demo user (run once; running it again resets the demo data)
npm start         # server on http://localhost:5001
```

**Terminal 2 - client**
```
cd client
npm install
npm run dev       # app on http://localhost:3000
```

Open http://localhost:3000 and log in with the demo account:
**demo@leasenest.com / demo1234** (or register your own account).

**Each manager has their own data.** The sample properties and leases belong to the demo account. A newly registered manager starts with an empty app and only sees what they add themselves.

Check the server any time at http://localhost:5001/api/health

## Run it with Docker

Docker Desktop must be running. In the project folder:
```
docker compose up --build
```
- App: http://localhost:3000
- API: http://localhost:5001/api/health

Add the sample data once (while the containers are running):
```
docker compose exec server node seed.js
```
Stop everything with `docker compose down`.

## Run the tests

```
cd client
npm test
```
15 tests (React Testing Library + Vitest): property card (with and without photo), property form, properties page filters, login page, lease calculation and distance calculation.

## Features and where they are

| Requirement | Where |
|---|---|
| React UI framework | Reactstrap in all pages (`client/src/pages`) |
| Textbox, Button, Dropdown, Radio, Checkbox, Date, Navbar with search | Property form, Lease form, `components/AppNavbar.jsx` |
| CRUD (properties and leases) | `server/controllers`, `client/src/slices`, `client/src/pages` |
| Server-side validation and calculation | `server/controllers/leaseController.js`, `server/utils/calculateLease.js` |
| MongoDB with 2+ collections (Text, Number, Boolean, Date) | `server/models` (Property, Lease, User) and `server/seed.js` |
| Redux Toolkit | `client/src/store.js`, `client/src/slices` |
| Login and register (each manager only sees their own data) | `authController.js`, `LoginPage.jsx`, the `owner` field in `server/models` |
| Property photos (image link) | Image URL field in `PropertyFormPage.jsx`, shown in `PropertyCard.jsx` |
| Location service | "Use my current location" (Property form) and "Near me" (Properties page) |
| Tests | `client/src/tests` |
| Containerization | `server/Dockerfile`, `client/Dockerfile`, `docker-compose.yml` |
| About / developer page | `client/src/pages/AboutPage.jsx` |

## Business rules (done on the server)

- **Total = months x monthly rent + deposit.** One month is counted as 30 days (first and last day included, minimum 1 month).
- End date must be after the start date.
- A property that already has an active lease cannot be rented again.
- Creating an active lease marks the property as **Rented**.
- Ending or deleting a lease makes the property **Available** again.
- Moving a lease to another property frees the old one and reserves the new one.
- A property with an active lease cannot be deleted.
- Every property and lease belongs to the manager who created it. Other managers cannot read, change or delete it.
- A photo link must start with http:// or https:// (the photo itself is not uploaded, only the link is saved).

## API

All routes except login and register need the header `Authorization: Bearer <token>`.

| Method | Route | What it does |
|---|---|---|
| POST | /api/auth/register | create account |
| POST | /api/auth/login | log in |
| GET / POST | /api/properties | list / create |
| GET / PUT / DELETE | /api/properties/:id | one / update / delete |
| GET / POST | /api/leases | list / create |
| GET / PUT / DELETE | /api/leases/:id | one / update / delete |

## GitHub (two repositories)

Create two empty repos on GitHub, for example `leasenest-server` and `leasenest-client`, then:

```
cd server
git init
git add .
git commit -m "first commit: server setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/leasenest-server.git
git push -u origin main
```
Do the same inside the `client` folder with the client repo. `.env` files are ignored by git on purpose (they contain passwords), so they are not uploaded.
Make small commits as you work (for example one per feature) so the commit history is clear.

## Deployment

**Database:** MongoDB Atlas (already used).

**Server (Render):** New -> Web Service -> connect the server repo.
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGO_URI`, `STUDENT_ID`, `JWT_SECRET` (Render sets `PORT` itself)
- Copy the live URL, for example `https://leasenest-server.onrender.com`

**Client (Vercel or Render Static Site):** import the client repo.
- Build command: `npm run build`, output folder: `dist`
- Environment variable: `VITE_API_URL` = `https://YOUR-SERVER-URL/api` (add it **before** building)
- `client/vercel.json` already makes page refresh work on Vercel. On Render Static Site, add a rewrite rule: source `/*`, destination `/index.html`.

After deploying the server, run the seed once from your own computer (the same Atlas database is used): `cd server && npm run seed`.

## Notes

- To add a photo, copy an image address from the web (right click -> Copy image address) and paste it in the Image URL field of the property form.
- Change the Atlas database user password after the project is done, and update `server/.env`.
- Free Render servers go to sleep; open the server URL a minute before your presentation.
