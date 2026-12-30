# Student Records REST API (MongoDB + Mongoose)

A persistent Student Record Management REST API built with Node.js, Express.js, MongoDB, and Mongoose using a clean modular MVC structure.

## Features

- Complete CRUD operations for student records stored in MongoDB.
- Schema validation with Mongoose (`required`, `unique` email, minimum age of `18`).
- Duplicate email prevention (handles MongoDB error code `11000` with HTTP `400`).
- Optional `?minAge=` query filtering (`GET /students?minAge=20`).
- Strict MongoDB `ObjectId` validation.
- Environment-based configuration via `.env` (supports local MongoDB and MongoDB Atlas).
- Modular architecture (`config`, `models`, `routes`, `controllers`).

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv

## Project Structure

```text
Assignment-5/
├── config/
│   └── db.js
├── controllers/
│   └── studentController.js
├── models/
│   └── Student.js
├── routes/
│   └── studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Installation

```bash
cd Assignment-5
npm install
```

## Environment Variable Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update `MONGO_URI` in `.env` with either your local MongoDB URI or your MongoDB Atlas connection string:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/studentRecordsDB
   ```
   *(Do not commit `.env` — it is listed in `.gitignore`.)*

## Start the Server

```bash
npm start
```

The server connects to MongoDB before listening on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/students` | Create a new student record (`201`) |
| `GET` | `/students` | Retrieve all students (`200`) |
| `GET` | `/students?minAge=20` | Retrieve students with `age >= minAge` (`200`) |
| `GET` | `/students/:id` | Retrieve a student by MongoDB `ObjectId` (`200` / `404`) |
| `PUT` | `/students/:id` | Update a student using `$set` (`200` / `404`) |
| `DELETE` | `/students/:id` | Delete a student by MongoDB `ObjectId` (`200` / `404`) |

## Example Request Bodies

### Create Student (`POST /students`)
```json
{
  "name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "age": 20,
  "course": "B.Tech CSE"
}
```

### Update Student (`PUT /students/:id`)
```json
{
  "age": 21,
  "course": "B.Tech AI"
}
```
