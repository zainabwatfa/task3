import type { Book } from "../models/book.model.js";
import type {
  CreateBookInput,
  UpdateBookInput,
} from "../schemas/book.schema.js";
import { NotFoundError } from "../utils/errors.js";

// The service layer owns the data and the rules about it.
// It knows nothing about HTTP: no req, no res, no status codes.

// Kept in memory only: the list resets every time the server restarts.
const books: Book[] = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", genre: "Programming", available: true },
  { id: 2, title: "Dune", author: "Frank Herbert", genre: "Science Fiction", available: false },
  { id: 3, title: "Sapiens", author: "Yuval Noah Harari", genre: "History", available: true },
];
let nextId = 4;

// The functions are async although an array needs no waiting. When the array
// is replaced by a real database, the controllers will not have to change.

export async function getAllBooks(): Promise<Book[]> {
  return books;
}

export async function getBookById(id: number): Promise<Book> {
  const book = books.find((item) => item.id === id);
  if (!book) {
    throw new NotFoundError(`Book #${id} was not found`);
  }
  return book;
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  const book: Book = { id: nextId++, ...input };
  books.push(book);
  return book;
}

export async function updateBook(
  id: number,
  changes: UpdateBookInput,
): Promise<Book> {
  const book = await getBookById(id);
  // Only the fields the client sent are in `changes`; the rest stay as they were.
  Object.assign(book, changes);
  return book;
}

export async function deleteBook(id: number): Promise<void> {
  const index = books.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new NotFoundError(`Book #${id} was not found`);
  }
  books.splice(index, 1);
}
