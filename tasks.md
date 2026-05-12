# Node.js Task Manager API — Project Tasks

> **Goal:** Build a complete backend Task Manager API using Node.js + Express with JWT authentication, where users can register, log in, and manage their own tasks.

---

## Phase 1: Project Setup & Environment

| #   | Task                             | Description                                                                              |
| --- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| 1.1 | **Initialize project**           | [x] Run `npm init -y` to create `package.json`.                                              |
| 1.2 | **Install dependencies**         | [x] Install `express`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `uuid` (or `nanoid`).           |
| 1.3 | **Install dev dependencies**     | [x] Install `nodemon` and any testing tools (e.g., `jest`, `supertest`) for development.     |
| 1.4 | **Create folder structure**      | [x] Organize into: `routes/`, `controllers/`, `middleware/`, `models/`, `config/`, `utils/`. |
| 1.5 | **Set up environment variables** | [x] Create `.env` file with `PORT`, `JWT_SECRET`, `SALT_ROUNDS`. Add `.env` to `.gitignore`. |
| 1.6 | **Create `.gitignore`**          | [x] Ignore `node_modules/`, `.env`, `data/` (if using JSON files), and OS files.             |
| 1.7 | **Create entry point**           | [x] Set up `server.js` or `app.js` with basic Express app and `dotenv` config.               |
| 1.8 | **Test server startup**          | [x] Run the app and verify it listens on the configured port.                                |

---

## Phase 2: Data Layer (Models & Storage)

| #   | Task                            | Description                                                                                                          |
| --- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 2.1 | **Choose storage method**       | [x] Decide: JSON files (simpler) or database (SQLite/PostgreSQL/MongoDB).                                                |
| 2.2 | **Create User model**           | [x] Define user schema: `id`, `email`, `password` (hashed), `createdAt`.                                                 |
| 2.3 | **Create Task model**           | [x] Define task schema: `id`, `userId` (owner), `title`, `description`, `completed` (boolean), `createdAt`, `updatedAt`. |
| 2.4 | **Implement data access layer** | [x] Create helper functions to read/write from JSON file or query database.                                              |
| 2.5 | **Seed/test data**              | [x] Create initial empty data files or database tables for testing.                                                      |

---

## Phase 3: Authentication System

| #   | Task                        | Description                                                                            |
| --- | --------------------------- | -------------------------------------------------------------------------------------- |
| 3.1 | **Registration controller** | [x] Create `POST /api/auth/register` — validate email/password, hash password, store user. |
| 3.2 | **Login controller**        | [x] Create `POST /api/auth/login` — verify email, compare hashed password, return JWT.     |
| 3.3 | **JWT token generation**    | [x] Sign JWT with user ID and email; set reasonable expiry (e.g., 24h).                    |
| 3.4 | **Auth middleware**         | [x] Create middleware to verify JWT from `Authorization: Bearer <token>` header.           |
| 3.5 | **Protect routes**          | [x] Apply auth middleware to all task routes. Return `401` if unauthenticated.             |
| 3.6 | **Attach user to request**  | [x] Decode JWT and attach `req.user` (user ID/email) for use in controllers.               |
| 3.7 | **Test auth endpoints**     | [x] Use Postman to verify register → login → token flow works correctly.                   |

---

## Phase 4: Task CRUD Operations

| #   | Task                      | Description                                                                           |
| --- | ------------------------- | ------------------------------------------------------------------------------------- |
| 4.1 | **Create task**           | [x] `POST /api/tasks` — create task linked to `req.user.id`, set `createdAt`/`updatedAt`. |
| 4.2 | **Get all tasks**         | [x] `GET /api/tasks` — return only tasks where `userId === req.user.id`.                  |
| 4.3 | **Get single task**       | [x] `GET /api/tasks/:id` — return task only if it belongs to the authenticated user.      |
| 4.4 | **Update task**           | [x] `PUT /api/tasks/:id` — update title/description, set `updatedAt`. Verify ownership.   |
| 4.5 | **Delete task**           | [x] `DELETE /api/tasks/:id` — remove task only if owned by current user.                  |
| 4.6 | **Toggle completion**     | [x] `PATCH /api/tasks/:id/complete` — toggle `completed` boolean, update `updatedAt`.     |
| 4.7 | **Ownership enforcement** | [x] For all task routes, return `403` if user tries to access another user's task.        |
| 4.8 | **Test all CRUD**         | [x] Verify each endpoint in Postman with valid/invalid tokens and ownership checks.       |

---

## Phase 5: Validation & Error Handling

| #   | Task                            | Description                                                                                                                                 |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1 | **Input validation middleware** | [x] Validate required fields (email format, password length, task title not empty).                                                             |
| 5.2 | **Centralized error handler**   | [x] Create Express error-handling middleware for consistent responses.                                                                          |
| 5.3 | **HTTP status codes**           | [x] Ensure correct codes: `200` OK, `201` Created, `400` Bad Request, `401` Unauthorized, `403` Forbidden, `404` Not Found, `500` Server Error. |
| 5.4 | **Duplicate email check**       | [x] Return `409` Conflict if registering with existing email.                                                                                   |
| 5.5 | **Task not found handling**     | [x] Return `404` when task ID doesn't exist or doesn't belong to user.                                                                          |
| 5.6 | **Async error catching**        | [x] Wrap async controllers or use `express-async-handler` to catch errors.                                                                      |

---

## Phase 6: Bonus Features (Optional)

| #   | Task                     | Description                                                           |
| --- | ------------------------ | --------------------------------------------------------------------- |
| 6.1 | **Task filtering**       | [x] Add query params: `?completed=true/false` to filter tasks by status.  |
| 6.2 | **Task search**          | [x] Add `?search=keyword` to search in task title/description.            |
| 6.3 | **Pagination**           | [x] Add `?page` and `?limit` query params with metadata (total, pages).   |
| 6.4 | **Sorting**              | [x] Add `?sortBy` and `?order` (e.g., `createdAt`, `updatedAt`, `title`). |
| 6.5 | **Role-based access**    | Add `role` field to User (`user`/`admin`); admin can view all tasks.  |
| 6.6 | **Rate limiting**        | Add `express-rate-limit` to prevent brute force on auth endpoints.    |
| 6.7 | **Task categories/tags** | Add optional `tags` or `category` field to tasks.                     |

---

## Phase 7: Testing & Documentation

| #   | Task                          | Description                                                                                                      |
| --- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 7.1 | **Create Postman collection** | [x] Export and save a Postman collection with all endpoints, sample bodies, and auth tokens.                         |
| 7.2 | **Test edge cases**           | [x] Test: empty inputs, invalid tokens, accessing others' tasks, duplicate emails, missing fields.                   |
| 7.3 | **Write README**              | [x] Include: project description, setup instructions, env variables, API endpoints table, how to run, testing guide. |
| 7.4 | **Add API documentation**     | [x] Document request/response formats for all endpoints (can be in README or separate docs).                         |
| 7.5 | **Unit tests (optional)**     | [x] Write tests for controllers, middleware, and models using Jest + Supertest.                                      |
| 7.6 | **Push to GitHub**            | [x] Initialize git repo, commit regularly, push to GitHub with clear commit messages.                                |

---

## Phase 8: Final Review & Polish

| #   | Task                    | Description                                                                           |
| --- | ----------------------- | ------------------------------------------------------------------------------------- |
| 8.1 | **Code review**         | Check for consistent naming, DRY principles, and clean code.                          |
| 8.2 | **Security audit**      | Ensure passwords are hashed, JWT secret is strong, no secrets in code.                |
| 8.3 | **Remove debug logs**   | Clean up `console.log` statements from production code.                               |
| 8.4 | **Final Postman test**  | Run full collection to verify all endpoints work end-to-end.                          |
| 8.5 | **Submit deliverables** | Ensure repo is public, README is complete, and Postman collection is included/shared. |

---

## Quick Reference: API Endpoints

| Method | Endpoint                  | Auth | Description          |
| ------ | ------------------------- | ---- | -------------------- |
| POST   | `/api/auth/register`      | No   | Register new user    |
| POST   | `/api/auth/login`         | No   | Login and get JWT    |
| POST   | `/api/tasks`              | Yes  | Create new task      |
| GET    | `/api/tasks`              | Yes  | Get all user's tasks |
| GET    | `/api/tasks/:id`          | Yes  | Get single task      |
| PUT    | `/api/tasks/:id`          | Yes  | Update task          |
| DELETE | `/api/tasks/:id`          | Yes  | Delete task          |
| PATCH  | `/api/tasks/:id/complete` | Yes  | Toggle completion    |

---

## Suggested File Structure

```
task-manager-api/
├── config/
│   └── db.js (or data/ for JSON files)
├── controllers/
│   ├── authController.js
│   └── taskController.js
├── middleware/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   └── validationMiddleware.js
├── models/
│   ├── User.js
│   └── Task.js
├── routes/
│   ├── authRoutes.js
│   └── taskRoutes.js
├── utils/
│   └── helpers.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

---

_Happy coding! 🚀_
