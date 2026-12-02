# Task 3 — Books REST API with Express 5 and TypeScript

A REST API that manages a list of books. It is built with Express 5 and TypeScript, validates incoming data with Zod, and keeps the books in memory. The code is split into three layers: Routes, Controllers and Services.

## Requirements

- Node.js and npm. The project was developed and tested with Node.js 26.13 and npm 11.20.

## Getting started

```bash
git clone https://github.com/zainabwatfa/task3.git
cd task3
npm install
npm run dev
```

The server starts at `http://localhost:3000`. To use another port, set the `PORT` environment variable.

## Scripts

| Command             | What it does                                                          |
| ------------------- | --------------------------------------------------------------------- |
| `npm run dev`       | Runs `src/server.ts` directly with `tsx` and restarts on file changes |
| `npm run typecheck` | Checks the types without writing any files (`tsc --noEmit`)           |
| `npm run build`     | Compiles `src/` to JavaScript in `dist/` with `tsc`                   |
| `npm start`         | Builds first (`prestart`), then runs `node dist/server.js`            |

## The Book model

```ts
interface Book {
  id: number;         // assigned by the server
  title: string;
  author: string;
  genre: string;
  available: boolean; // true while the book can be borrowed
}
```

## Endpoints

All paths start with `/api/books`.

| Method   | Path             | What it does              | Success              | Possible errors |
| -------- | ---------------- | ------------------------- | -------------------- | --------------- |
| `GET`    | `/api/books`     | Lists every book          | `200` + array        | —               |
| `GET`    | `/api/books/:id` | Returns one book          | `200` + book         | `400`, `404`    |
| `POST`   | `/api/books`     | Creates a book            | `201` + the new book | `400`           |
| `PATCH`  | `/api/books/:id` | Changes some of the fields | `200` + updated book | `400`, `404`    |
| `DELETE` | `/api/books/:id` | Removes a book            | `204`, empty body    | `400`, `404`    |

Example:

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title": "Emma", "author": "Jane Austen", "genre": "Novel"}'
```

```json
{ "id": 4, "title": "Emma", "author": "Jane Austen", "genre": "Novel", "available": true }
```

## Project structure

```
task3/
├── package.json
├── tsconfig.json
├── postman/
│   └── Books-API.postman_collection.json   # Ready-made requests and tests
└── src/
    ├── server.ts                       # Starts the HTTP server
    ├── app.ts                          # Builds the Express app: middleware, routes, error handling
    ├── routes/
    │   └── books.routes.ts             # Maps method + path to a controller
    ├── controllers/
    │   └── books.controller.ts         # Reads and validates the request, sends the response
    ├── services/
    │   └── books.service.ts            # The in-memory books array and the operations on it
    ├── models/
    │   └── book.model.ts               # The Book interface
    ├── schemas/
    │   └── book.schema.ts              # Zod schemas for POST, PATCH and the :id parameter
    ├── middleware/
    │   └── errorHandler.ts             # 404 for unknown routes and the central error handler
    └── utils/
        └── errors.ts                   # AppError and NotFoundError
```

### How a request moves through the layers

```
request → Route → Controller → Service → Controller → response
                      │            │
                      └── throws ──┴──→ error handler → error response
```

- **Routes** only decide which controller handles a method and path.
- **Controllers** deal with HTTP: they validate `req.params` and `req.body`, call the service and choose the status code. They contain no data logic.
- **Services** own the data and the rules about it. They know nothing about `req` and `res`, so the storage could be replaced by a database without touching the controllers.

## Validation

`POST` and `PATCH` bodies are validated with Zod before they reach the service.

| Field       | Rule                                        | `POST`                      | `PATCH`  |
| ----------- | ------------------------------------------- | --------------------------- | -------- |
| `title`     | text, 1–200 characters after trimming       | required                    | optional |
| `author`    | text, 1–100 characters after trimming       | required                    | optional |
| `genre`     | text, 1–50 characters after trimming        | required                    | optional |
| `available` | `true` or `false`                           | optional, defaults to `true` | optional |

- A `PATCH` body must contain at least one of these fields.
- Fields that are not in the table, such as `id`, are ignored. The server assigns the id and it cannot be changed.
- The `:id` in the URL must be a positive whole number.

## Error handling

Controllers have no `try` / `catch`. When validation fails or a book is missing, the code throws; Express 5 forwards anything thrown in a handler, including a rejected Promise from an `async` handler, to one central error handler in `src/middleware/errorHandler.ts`. That handler picks the status code, so every error has the same JSON shape.

| Status | When                                             | Body                                                   |
| ------ | ------------------------------------------------ | ------------------------------------------------------ |
| `400`  | The body or the `:id` did not pass validation    | `{ "error": "Validation failed", "details": [...] }`   |
| `400`  | The body is not valid JSON                       | `{ "error": "Request body is not valid JSON" }`        |
| `404`  | No book has that id                              | `{ "error": "Book #9999 was not found" }`              |
| `404`  | No route matches the method and path             | `{ "error": "Route GET /api/authors not found" }`      |
| `500`  | Any unexpected error (a bug)                     | `{ "error": "Internal server error" }`                 |

Each entry in `details` names the field and the problem. `field` is an empty string when the problem is with the body as a whole:

```json
{
  "error": "Validation failed",
  "details": [
    { "field": "title", "message": "Invalid input: expected string, received undefined" }
  ]
}
```

For a `500` the real error is printed in the server console and the client only receives the generic message, so nothing internal leaks out.

## Testing with Postman

The collection in `postman/Books-API.postman_collection.json` holds 18 requests with 39 checks.

1. Start the server with `npm run dev`.
2. In Postman choose **Import** and select the collection file.
3. Open the collection and choose **Run**, keeping the requests in their order.

| Folder                                   | Requests | What it covers |
| ---------------------------------------- | -------- | -------------- |
| CRUD (valid requests)                    | 7        | List, create, read, two updates, delete, and reading the deleted book (`404`) |
| Validation and errors (invalid requests) | 11       | Missing and empty fields, wrong types, broken JSON, empty `PATCH`, unknown ids, a non-numeric id, an unknown route |

Expected result: 18 requests, 39 passed checks, 0 failed.

"Create a book" saves the new id in the `bookId` collection variable and the requests after it reuse that id, so the first folder has to run in order. The base URL is the `baseUrl` collection variable.

The same collection can be run from the terminal:

```bash
npx newman run postman/Books-API.postman_collection.json
```

## Note on data

The books live only in memory. Nothing is saved to a file or a database, so every restart begins again with the same three books.

## AI use

I built this project with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant (model: Claude Fable 5.2).

**How I used it**

- I gave Claude Code the six requirements of the task.
- Claude Code wrote the code, the configuration files, the Postman collection and this README. It followed the structure and the error-handling style of the Express example from the course.
- It explained in Arabic how the layers work together.

**What I did myself**

- I created the GitHub repository and provided it.
- I imported the collection into Postman, started the server with `npm run dev` and ran the collection: all 18 requests and 39 checks passed.

**Decisions Claude Code made**

The task left these open and Claude Code chose them:

- Numeric ids that the server assigns, starting after three sample books.
- `available` defaults to `true` on `POST`.
- `DELETE` answers with `204` and an empty body.
- A `PATCH` with no fields is rejected with `400`.
- The `:id` parameter is validated with Zod as well, although the task only asks for `POST` and `PATCH` bodies.
- The service functions are `async`, so a database can replace the array later.

**How the result was checked**

- The project was type-checked and compiled with `tsc` with no errors.
- Claude Code started the server and ran the Postman collection with `newman`, Postman's command-line runner: 18 requests, 39 checks, 0 failures.
- It sent extra requests with `curl` for cases outside the collection: a `PATCH` with no body, a body that only contains `id`, and the ids `0` and `1.5`. All returned `400`.
- `npm run dev` was started to confirm that the development script works.
- The published repository was cloned into an empty folder, installed with `npm install`, built, and the collection was run against it again with the same result.
- I ran the collection myself in the Postman app, as described above.
