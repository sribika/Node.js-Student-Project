# Node.js Task Manager API

A robust, secure Task Manager API built with Node.js, Express, and JSON-based persistence. Features JWT authentication, full CRUD operations for tasks, and advanced filtering/sorting/pagination.

## Features

- **Authentication**: JWT-based secure login and registration.
- **Task Management**: Create, read, update, delete, and toggle task completion.
- **Ownership**: Strict enforcement ensuring users only access their own tasks.
- **Advanced Filtering**: Filter by completion status and search by keywords.
- **Pagination & Sorting**: Paginated results with customizable sorting options.
- **Error Handling**: Centralized error management for consistent API responses.
- **Validation**: Input validation for all critical endpoints.

## Tech Stack

- **Node.js** & **Express**
- **JSON Files** for data persistence (via a custom data layer)
- **JWT** (JSON Web Token) for authentication
- **Bcryptjs** for password hashing
- **Jest** & **Supertest** for automated testing

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd node-auth
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key
   SALT_ROUNDS=10
   ```

4. Run the application:
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

## API Documentation

### Authentication Endpoints

#### Register a New User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "strongpassword"
  }
  ```
- **Response (201)**:
  ```json
  {
    "status": "success",
    "token": "JWT_TOKEN_HERE"
  }
  ```

#### Login
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "strongpassword"
  }
  ```
- **Response (200)**:
  ```json
  {
    "status": "success",
    "token": "JWT_TOKEN_HERE"
  }
  ```

### Task Endpoints (Protected)
*All task endpoints require an `Authorization: Bearer <token>` header.*

#### Create Task
- **URL**: `/api/tasks`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "title": "Complete Project Phase 7",
    "description": "Write documentation and tests",
    "completed": false
  }
  ```

#### Get All Tasks
- **URL**: `/api/tasks`
- **Method**: `GET`
- **Query Params**:
  - `completed` (optional): `true` or `false`
  - `search` (optional): search in title and description
  - `sortBy` (optional): field name (e.g., `title`, `createdAt`)
  - `order` (optional): `asc` or `desc`
  - `page` (optional): page number (default: 1)
  - `limit` (optional): results per page (default: 10)

#### Get Single Task
- **URL**: `/api/tasks/:id`
- **Method**: `GET`

#### Update Task
- **URL**: `/api/tasks/:id`
- **Method**: `PUT`
- **Body**: Any combination of `title`, `description`, `completed`.

#### Delete Task
- **URL**: `/api/tasks/:id`
- **Method**: `DELETE`

#### Toggle Completion
- **URL**: `/api/tasks/:id/complete`
- **Method**: `PATCH`

## Testing

Run the automated test suite:
```bash
npm test
```

For manual edge case testing:
```bash
node scratch/test-edge-cases.js
```

## License

ISC
