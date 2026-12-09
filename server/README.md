# LeaseNest - Server

Express + MongoDB (Mongoose) API for LeaseNest.

```
npm install
npm run seed     # sample data (run once)
npm start        # http://localhost:5001
```

Settings are in `.env`: `PORT`, `MONGO_URI`, `STUDENT_ID`, `JWT_SECRET`.
The database name is `leasenest_` + the student ID.
See the main README for the API list and the business rules.
