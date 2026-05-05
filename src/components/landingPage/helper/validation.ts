// ============================================
// FORM VALIDATION HELPERS
// ============================================

import type { TripInput } from '../../../types/trip';

export interface ValidationErrors {
  origin?: string;
  startDate?: string;
  endDate?: string;
  budget?: string;
  travelers?: string;
}

/**
 * Validate trip input form
 */
export function validateTripInput(input: TripInput): ValidationErrors {
  const errors: ValidationErrors = {};

  // Origin validation
  if (!input.origin || input.origin.trim().length < 2) {
    errors.origin = 'Please enter your departure city';
  }

  // Date validation
  if (!input.startDate) {
    errors.startDate = 'Please select a start date';
  }

  if (!input.endDate) {
    errors.endDate = 'Please select an end date';
  }

  if (input.startDate && input.endDate) {
    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      errors.startDate = 'Start date cannot be in the past';
    }

    if (end <= start) {
      errors.endDate = 'End date must be after start date';
    }

    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 365) {
      errors.endDate = 'Trip cannot be longer than 365 days';
    }
  }

  // Budget validation
  if (!input.budget || input.budget < 100) {
    errors.budget = 'Budget must be at least $100';
  } else if (input.budget > 100000) {
    errors.budget = 'Budget cannot exceed $100,000';
  }

  // Travelers validation
  if (!input.travelers || input.travelers < 1) {
    errors.travelers = 'At least 1 traveler required';
  } else if (input.travelers > 20) {
    errors.travelers = 'Maximum 20 travelers allowed';
  }

  return errors;
}

/**
 * Check if form has errors
 */
export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * Check if dates are valid
 */
export function areDatesValid(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  const start = new Date(startDate);
  const end = new Date(endDate);
  return end > start;
}