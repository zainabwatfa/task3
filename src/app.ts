import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { booksRouter } from "./routes/books.routes.js";

export const app = express();

// Turns a JSON request body into an object on req.body.
app.use(express.json());

app.use("/api/books", booksRouter);

// Any request that matched no route above.
app.use(notFoundHandler);

// Must stay last: it catches errors from everything registered above it.
app.use(errorHandler);
