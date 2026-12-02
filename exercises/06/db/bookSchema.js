import { z } from 'zod';

export const bookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  year: z
    .number()
    .int('Year must be an integer')
    .min(-2147483648, 'Year is out of range')
    .max(2147483647, 'Year is out of range'),
});
