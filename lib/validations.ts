import { z } from 'zod';

// Base resource schema
const baseResourceSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
});

// Journal validation schema
export const journalSchema = baseResourceSchema.extend({
  type: z.literal('journal'),
  publisher: z.string().min(1, 'Publisher is required'),
  discipline: z.string().min(1, 'Discipline is required'),
  country: z.string().min(1, 'Country is required'),
  impactFactor: z.number().positive().optional(),
  issn: z.string().optional(),
  issnOnline: z.string().optional(),
  issnPrint: z.string().optional(),
  chiefEditor: z.string().optional(),
  frequency: z.enum(['yearly', 'monthly', 'weekly', 'daily', 'quarterly', 'biannual']),
  licenseType: z.enum(['open-access', 'subscription', 'free', 'paid', 'cc-by', 'cc-by-sa', 'cc-by-nc']),
  indexingDatabases: z.array(z.string()).optional(),
  peerReviewType: z.enum(['single-blind', 'double-blind', 'open']).optional(),
  coverageStartYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  coverageEndYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  coverageStatus: z.enum(['ongoing', 'stopped']).default('ongoing'),
  subjects: z.array(z.string()).optional(),
  keywords: z.array(z.string()).optional(),
});

// Article validation schema
export const articleSchema = baseResourceSchema.extend({
  type: z.literal('article'),
  authors: z.array(z.string()).min(1, 'At least one author is required'),
  journal: z.string().optional(),
  publishedDate: z.date(),
  doi: z.string().optional(),
  citationCount: z.number().int().min(0).optional(),
  articleType: z.enum(['pdf', 'word', 'html', 'epub']),
  references: z.array(z.string()).optional(),
  keywords: z.array(z.string()).optional(),
});

// Blog validation schema
export const blogSchema = baseResourceSchema.extend({
  type: z.literal('blog'),
  author: z.string().min(1, 'Author is required'),
  website: z.string().url('Valid website URL is required'),
  lastUpdated: z.date(),
  categories: z.array(z.string()).min(1, 'At least one category is required'),
  tags: z.array(z.string()).optional(),
});

// Institution validation schema
export const institutionSchema = baseResourceSchema.extend({
  type: z.literal('institution'),
  address: z.string().min(1, 'Address is required'),
  country: z.string().min(1, 'Country is required'),
  contactEmail: z.string().email('Valid email is required'),
  contactPhone: z.string().optional(),
  website: z.string().url('Valid website URL is required'),
  establishedYear: z.number().int().min(1800).max(new Date().getFullYear()).optional(),
  researchAreas: z.array(z.string()).min(1, 'At least one research area is required'),
});

// Union schema for all resource types
export const resourceSchema = z.discriminatedUnion('type', [
  journalSchema,
  articleSchema,
  blogSchema,
  institutionSchema,
]);

// File upload schema
export const fileUploadSchema = z.object({
  name: z.string().min(1),
  size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'),
  type: z.string().refine(
    (type) => ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(type),
    'Invalid file type'
  ),
});

// Search and filter schemas
export const searchSchema = z.object({
  query: z.string().optional(),
  type: z.enum(['journal', 'article', 'blog', 'institution']).optional(),
  country: z.string().optional(),
  discipline: z.string().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export type JournalInput = z.infer<typeof journalSchema>;
export type ArticleInput = z.infer<typeof articleSchema>;
export type BlogInput = z.infer<typeof blogSchema>;
export type InstitutionInput = z.infer<typeof institutionSchema>;
export type ResourceInput = z.infer<typeof resourceSchema>;
export type SearchInput = z.infer<typeof searchSchema>;