// Request validation middleware
import type { Context, Next } from 'hono';

export type ValidationRule = {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'email' | 'uuid';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
};

export class ValidationError extends Error {
  constructor(public errors: Record<string, string>) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

export function validate(data: any, rules: ValidationRule[]): Record<string, string> | null {
  const errors: Record<string, string> = {};

  for (const rule of rules) {
    const value = data[rule.field];

    // Required check
    if (rule.required && (value === undefined || value === null || value === '')) {
      errors[rule.field] = `${rule.field} is required`;
      continue;
    }

    // Skip further validation if field is not required and empty
    if (!rule.required && (value === undefined || value === null || value === '')) {
      continue;
    }

    // Type validation
    if (rule.type) {
      switch (rule.type) {
        case 'string':
          if (typeof value !== 'string') {
            errors[rule.field] = `${rule.field} must be a string`;
          }
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            errors[rule.field] = `${rule.field} must be a number`;
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean') {
            errors[rule.field] = `${rule.field} must be a boolean`;
          }
          break;
        case 'email':
          if (typeof value !== 'string' || !validateEmail(value)) {
            errors[rule.field] = `${rule.field} must be a valid email`;
          }
          break;
        case 'uuid':
          if (typeof value !== 'string' || !validateUUID(value)) {
            errors[rule.field] = `${rule.field} must be a valid UUID`;
          }
          break;
      }
    }

    // String length validation
    if (typeof value === 'string') {
      if (rule.minLength !== undefined && value.length < rule.minLength) {
        errors[rule.field] = `${rule.field} must be at least ${rule.minLength} characters`;
      }
      if (rule.maxLength !== undefined && value.length > rule.maxLength) {
        errors[rule.field] = `${rule.field} must be at most ${rule.maxLength} characters`;
      }
    }

    // Number range validation
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors[rule.field] = `${rule.field} must be at least ${rule.min}`;
      }
      if (rule.max !== undefined && value > rule.max) {
        errors[rule.field] = `${rule.field} must be at most ${rule.max}`;
      }
    }

    // Pattern validation
    if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
      errors[rule.field] = `${rule.field} has invalid format`;
    }

    // Custom validation
    if (rule.custom) {
      const result = rule.custom(value);
      if (result !== true) {
        errors[rule.field] = typeof result === 'string' ? result : `${rule.field} is invalid`;
      }
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

export const validateBody = (rules: ValidationRule[]) => {
  return async (c: Context, next: Next) => {
    const body = await c.req.json();
    const errors = validate(body, rules);

    if (errors) {
      return c.json(
        {
          error: 'ValidationError',
          message: 'Request validation failed',
          errors,
        },
        400
      );
    }

    // Store validated body for use in route handler
    c.set('validatedBody', body);
    await next();
  };
};

