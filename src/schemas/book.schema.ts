import { z } from "zod";

// The text fields a client is allowed to send. `id` is not here on purpose:
// the server assigns it, so a client can never set or change it.
const bookFields = {
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(100),
  genre: z.string().trim().min(1).max(50),
};

// POST /api/books: every text field is required, `available` defaults to true.
export const createBookSchema = z.object({
  ...bookFields,
  available: z.boolean().default(true),
});

// PATCH /api/books/:id: every field is optional, but an update that changes
// nothing is a mistake, so at least one field must be present.
// `available` has no default here: a default would silently reset the value
// on every update that does not mention it.
export const updateBookSchema = z
  .object({ ...bookFields, available: z.boolean() })
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Provide at least one field to update",
  });

// URL parameters always arrive as strings, so ":id" is converted to a number
// before it is checked.
export const bookParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

// The TypeScript types are derived from the schemas, so the validation rules
// and the types cannot drift apart.
export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
