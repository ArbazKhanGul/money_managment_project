// Form validation utilities
import { z } from 'zod';

// Common validation schemas
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must be less than 50 characters');

export const phoneSchema = z
  .string()
  .regex(
    /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
    'Invalid phone number',
  )
  .optional()
  .or(z.literal(''));

export const amountSchema = z
  .number()
  .positive('Amount must be positive')
  .min(0.01, 'Amount must be at least 0.01');

export const descriptionSchema = z
  .string()
  .min(1, 'Description is required')
  .max(200, 'Description must be less than 200 characters');

// Auth Schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    firstName: nameSchema,
    lastName: z
      .string()
      .max(50, 'Last name must be less than 50 characters')
      .optional(),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Expense Schemas
export const expenseSchema = z.object({
  description: descriptionSchema,
  amount: amountSchema,
  date: z.date(),
  category: z.string().min(1, 'Category is required'),
  paidBy: z.string().min(1, 'Payer is required'),
  splitType: z.enum(['equal', 'exact', 'percentage', 'shares']),
  notes: z.string().max(500).optional(),
});

// Transaction Schemas
export const transactionSchema = z.object({
  type: z.enum(['income', 'expense', 'transfer']),
  amount: amountSchema,
  description: descriptionSchema,
  date: z.date(),
  category: z.string().min(1, 'Category is required'),
  account: z.string().min(1, 'Account is required'),
  toAccount: z.string().optional(),
  notes: z.string().max(500).optional(),
});

// Budget Schemas
export const budgetSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  amount: amountSchema,
  category: z.string().optional(),
  period: z.enum(['weekly', 'monthly', 'quarterly', 'yearly', 'custom']),
  startDate: z.date(),
  endDate: z.date().optional(),
  alertThreshold: z.number().min(0).max(100).default(80),
});

// Goal Schemas
export const goalSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  description: z.string().max(200).optional(),
  targetAmount: amountSchema,
  category: z.enum([
    'savings',
    'investment',
    'debt_payoff',
    'emergency_fund',
    'vacation',
    'education',
    'home',
    'car',
    'retirement',
    'other',
  ]),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  targetDate: z.date(),
});

// Account Schemas
export const accountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  type: z.enum([
    'cash',
    'bank',
    'credit_card',
    'debit_card',
    'savings',
    'investment',
    'loan',
    'wallet',
    'other',
  ]),
  institution: z.string().max(50).optional(),
  balance: z.number().default(0),
  color: z.string().optional(),
  icon: z.string().optional(),
});

// Group Schemas
export const groupSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  description: z.string().max(200).optional(),
  type: z.enum(['home', 'trip', 'couple', 'friends', 'work', 'other']),
  simplifyDebts: z.boolean().default(true),
});

// Bill Schemas
export const billSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  amount: amountSchema,
  category: z.string().min(1, 'Category is required'),
  dueDate: z.date(),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']),
  reminderDays: z.number().min(0).max(30).default(3),
  autopay: z.boolean().default(false),
  vendor: z.string().max(50).optional(),
});

// Subscription Schemas
export const subscriptionSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  amount: amountSchema,
  category: z.string().min(1, 'Category is required'),
  billingCycle: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']),
  startDate: z.date(),
  provider: z.string().min(1, 'Provider is required').max(50),
});

// Category Schemas
export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(30),
  icon: z.string().min(1, 'Icon is required'),
  color: z.string().min(1, 'Color is required'),
  type: z.enum(['income', 'expense', 'both']),
});

// Profile Schemas
export const profileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  currency: z.string().length(3),
  language: z.string().min(2).max(5),
  timezone: z.string(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ExpenseFormData = z.infer<typeof expenseSchema>;
export type TransactionFormData = z.infer<typeof transactionSchema>;
export type BudgetFormData = z.infer<typeof budgetSchema>;
export type GoalFormData = z.infer<typeof goalSchema>;
export type AccountFormData = z.infer<typeof accountSchema>;
export type GroupFormData = z.infer<typeof groupSchema>;
export type BillFormData = z.infer<typeof billSchema>;
export type SubscriptionFormData = z.infer<typeof subscriptionSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
