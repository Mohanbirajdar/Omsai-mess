/**
 * Pricing Configuration
 * Centralized pricing and plan definitions for the mess management system
 */

export type SubscriptionType = 'full_month' | 'half_month' | 'single_time';
export type PaymentStatus = 'success' | 'pending' | 'failed' | 'due';
export type MemberStatus = 'active' | 'inactive' | 'pending';

/**
 * Plan pricing in INR
 */
export const PLAN_PRICES: Record<SubscriptionType, number> = {
  full_month: 2600,   // Lunch + Dinner
  half_month: 1800,   // 15 days
  single_time: 1500,  // Lunch OR Dinner
} as const;

/**
 * Plan display labels
 */
export const PLAN_LABELS: Record<SubscriptionType, string> = {
  full_month: 'Lunch + Dinner',
  half_month: '👧 Full Month (Only for Girls)',
  single_time: 'Lunch OR Dinner'
} as const;

/**
 * Plan descriptions
 */
export const PLAN_DESCRIPTIONS: Record<SubscriptionType, string> = {
  full_month: 'Lunch + Dinner for 30 days',
  half_month: 'Lunch + Dinner for 15 days',
  single_time: 'Lunch OR Dinner for 30 days'
} as const;

/**
 * Plan benefits for display
 */
export const PLAN_BENEFITS: Record<SubscriptionType, string[]> = {
  full_month: ['Lunch (12-2 PM)', 'Dinner (7-9 PM)', '60 meals/month', 'Best Value'],
  half_month: ['Lunch (12-2 PM)', 'Dinner (7-9 PM)', '30 meals/15 days'],
  single_time: ['Lunch OR Dinner', '30 meals/month', 'Flexible timing']
} as const;

/**
 * Get price for a specific plan
 */
export function getPlanPrice(plan: SubscriptionType): number {
  return PLAN_PRICES[plan];
}

/**
 * Calculate expiry date based on plan type and join date
 */
export function calculateExpiryDate(joinDate: string, plan: SubscriptionType): string {
  const startDate = new Date(joinDate);
  const expiryDate = new Date(startDate);
  
  if (plan === 'half_month') {
    expiryDate.setDate(expiryDate.getDate() + 15);
  } else {
    expiryDate.setMonth(expiryDate.getMonth() + 1);
  }
  
  return expiryDate.toISOString().split('T')[0];
}

/**
 * Calculate remaining amount
 */
export function calculateRemainingAmount(totalDue: number, amountPaid: number): number {
  const remaining = totalDue - amountPaid;
  return remaining > 0 ? remaining : 0;
}

/**
 * Check if subscription is expiring soon (within 7 days)
 */
export function isExpiringSoon(expiryDate: string): boolean {
  const expiry = new Date(expiryDate);
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  
  return expiry <= sevenDaysFromNow && expiry >= new Date();
}

/**
 * Validate plan type
 */
export function isValidPlan(plan: string): plan is SubscriptionType {
  return Object.keys(PLAN_PRICES).includes(plan);
}
