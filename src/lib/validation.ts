/**
 * Validation Utilities using Zod
 * Centralized validation schemas for API endpoints
 */

import { z } from 'zod';

/**
 * User validation schemas
 */
export const emailSchema = z.string().email('Invalid email address');
export const phoneSchema = z.string().regex(/^\d{10}$/, 'Phone must be 10 digits');
export const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');

/**
 * Subscription creation validation
 */
export const createSubscriptionSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  userName: z.string().min(1, 'Name is required'),
  userEmail: emailSchema,
  userPhone: phoneSchema.nullable().optional(),
  plan: z.enum(['full_month', 'half_month', 'single_time']),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  paymentAmount: z.number().min(500, 'Minimum payment is ₹500').max(10000, 'Maximum payment is ₹10000'),
  paymentType: z.enum(['full', 'advance']),
  specialNotes: z.string().max(500, 'Notes too long').optional()
});

/**
 * Member creation validation
 */
export const addMemberSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  plan: z.enum(['full_month', 'half_month', 'single_time']),
  join_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  parent_name: z.string().max(100).optional(),
  parent_mobile: phoneSchema.optional(),
  address: z.string().max(500).optional(),
  admin_id: z.string().uuid()
});

/**
 * Update member validation
 */
export const updateMemberSchema = z.object({
  memberId: z.string().uuid(),
  name: z.string().min(2).max(100).optional(),
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  plan: z.enum(['full_month', 'half_month', 'single_time']).optional(),
  joinDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(['active', 'inactive', 'pending']).optional(),
  advancePayment: z.number().min(0).max(10000).optional(),
  totalAmountDue: z.number().min(0).max(10000).optional(),
  remainingAmount: z.number().min(0).max(10000).optional(),
  parentName: z.string().max(100).optional(),
  parentMobile: phoneSchema.optional(),
  address: z.string().max(500).optional()
});

/**
 * Payment callback validation
 */
export const paymentCallbackSchema = z.object({
  merchantId: z.string(),
  merchantTransactionId: z.string(),
  transactionId: z.string(),
  amount: z.number().positive(),
  state: z.enum(['COMPLETED', 'FAILED', 'PENDING']),
  responseCode: z.string()
});

/**
 * Subscription request validation
 */
export const subscriptionRequestSchema = z.object({
  userId: z.string().uuid(),
  userName: z.string().min(1),
  userEmail: emailSchema,
  userPhone: phoneSchema.nullable().optional(),
  plan: z.enum(['full_month', 'half_month', 'single_time']),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  message: z.string().max(500).optional()
});

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  try {
    emailSchema.parse(email);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate phone format
 */
export function isValidPhone(phone: string): boolean {
  try {
    phoneSchema.parse(phone);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate and parse with error handling
 */
export function validateAndParse<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]; // Changed from errors to issues
      return { success: false, error: firstError.message };
    }
    return { success: false, error: 'Validation failed' };
  }
}
