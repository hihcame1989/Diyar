import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters.'),
    confirmPassword: z.string().min(6, 'Confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().trim().min(10, 'Please share at least 10 characters in your review.').max(600),
});

export const listingSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters.').max(80),
  propertyType: z.enum(['apartment', 'house', 'villa', 'land']),
  listingCategory: z.enum(['rent', 'sale']),
  price: z.coerce.number().positive('Enter a valid positive price.'),
  pricePeriod: z.enum(['night', 'month', 'sale']),
  address: z.string().trim().min(4, 'Enter a street address.'),
  city: z.string().trim().min(2, 'Enter a city.'),
  country: z.string().trim().min(2, 'Enter a country.'),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  areaSqm: z.coerce.number().int().min(15, 'Area must be at least 15 m².'),
  description: z.string().trim().min(20, 'Description should be at least 20 characters.'),
  lat: z.number(),
  lng: z.number(),
  status: z.enum(['active', 'sold', 'draft']),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4, 'Enter a short subject line.'),
  email: z.string().trim().email('Enter a valid email address.'),
  message: z.string().trim().min(15, 'Describe your question in at least 15 characters.'),
});

export const cardTokenSchema = z.object({
  cardHolder: z.string().trim().min(2, 'Enter the cardholder name.'),
  last4: z.string().regex(/^\d{4}$/, 'Enter the last 4 digits of your test card.'),
  expMonth: z.coerce.number().int().min(1).max(12),
  expYear: z.coerce.number().int().min(2026).max(2040),
  brand: z.enum(['Visa', 'Mastercard', 'Amex']),
});
