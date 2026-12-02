import type { RequestHandler } from "express";
import {
  bookParamsSchema,
  createBookSchema,
  updateBookSchema,
} from "../schemas/book.schema.js";
import * as booksService from "../services/books.service.js";

// The controller layer translates between HTTP and the service:
// read and validate the request, call the service, send the response.
//
// There is no try/catch here. parse() throws a ZodError on bad input and the
// service throws a NotFoundError for a missing book. Express 5 passes anything
// thrown in a handler (or a rejected Promise from an async handler) to the
// central error handler, which picks the status code.

export const listBooks: RequestHandler = async (_req, res) => {
  const books = await booksService.getAllBooks();
  res.json(books);
};

export const getBook: RequestHandler = async (req, res) => {
  const { id } = bookParamsSchema.parse(req.params);
  const book = await booksService.getBookById(id);
  res.json(book);
};

export const createBook: RequestHandler = async (req, res) => {
  const input = createBookSchema.parse(req.body);
  const book = await booksService.createBook(input);
  res.status(201).json(book);
};

export const updateBook: RequestHandler = async (req, res) => {
  const { id } = bookParamsSchema.parse(req.params);
  const changes = updateBookSchema.parse(req.body);
  const book = await booksService.updateBook(id, changes);
  res.json(book);
};

export const deleteBook: RequestHandler = async (req, res) => {
  const { id } = bookParamsSchema.parse(req.params);
  await booksService.deleteBook(id);
  // 204: the request succeeded and there is nothing to send back.
  res.status(204).end();
};
