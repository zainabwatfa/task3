// Base class for failures this app expects and knows how to report.
// Each one carries the HTTP status code the client should receive.
// Anything else that gets thrown is a bug and is answered with a 500.
export class AppError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
  }
}

// The caller asked for something that does not exist.
export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
