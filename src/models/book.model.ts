// The shape of a book as the API stores and returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  available: boolean; // true while the book can be borrowed
}
