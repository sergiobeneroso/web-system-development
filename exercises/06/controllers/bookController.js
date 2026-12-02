import bookModel from '../models/bookModel.js';
import { bookSchema } from '../db/bookSchema.js';

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return null;
  }
  return id;
};

export const getBooks = async (request, response) => {
  const books = await bookModel.getBooks();
  response.json(books);
};

export const getBookById = async (request, response) => {
  const id = parseId(request.params.id);
  if (id === null) {
    return response.status(400).json({ error: 'malformatted id' });
  }
  const book = await bookModel.getBookById(id);
  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }
  response.json(book);
};

export const createBook = async (request, response) => {
  const result = bookSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }
  const newBook = await bookModel.createBook(result.data);
  response.status(201).json(newBook);
};

export const deleteBook = async (request, response) => {
  const id = parseId(request.params.id);
  if (id === null) {
    return response.status(400).json({ error: 'malformatted id' });
  }
  const book = await bookModel.getBookById(id);
  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }
  await bookModel.deleteBook(id);
  response.status(204).end();
};
