import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";

// Runs when a request matched none of the routes.
export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
};

// Every error thrown anywhere in the app ends up here.
// Express recognises an error handler by its four arguments.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // 400: the data did not match a Zod schema.
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  // 400: express.json() could not parse the request body.
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Request body is not valid JSON" });
    return;
  }

  // A failure the app expects, such as a missing book (404).
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // 500: anything else is a bug on our side. Log the details for us,
  // but send the client a generic message so nothing internal leaks out.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
