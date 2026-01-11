/**
 * Payment Security Utilities
 * PhonePe signature verification and payment processing utilities
 */

import crypto from 'crypto';

/**
 * Verify PhonePe payment callback signature
 * @param payload - Base64 encoded payment response
 * @param receivedSignature - X-VERIFY header value
 * @param saltKey - PhonePe salt key from environment
 * @param saltIndex - PhonePe salt index from environment
 * @returns boolean indicating if signature is valid
 */
export function verifyPhonePeSignature(
  payload: string,
  receivedSignature: string,
  saltKey: string,
  saltIndex: string
): boolean {
  try {
    // PhonePe signature format: SHA256(base64(response) + "/pg/v1/status/" + saltKey) + ### + saltIndex
    const stringToHash = `${payload}/pg/v1/status/${saltKey}`;
    const expectedHash = crypto
      .createHash('sha256')
      .update(stringToHash)
      .digest('hex');
    
    const expectedSignature = `${expectedHash}###${saltIndex}`;
    
    return receivedSignature === expectedSignature;
  } catch (error) {
    console.error('Error verifying PhonePe signature:', error);
    return false;
  }
}

/**
 * Generate PhonePe payment signature
 * @param payload - Base64 encoded payment request
 * @param saltKey - PhonePe salt key
 * @param saltIndex - PhonePe salt index
 * @returns Signature string for X-VERIFY header
 */
export function generatePhonePeSignature(
  payload: string,
  saltKey: string,
  saltIndex: string
): string {
  const stringToHash = `${payload}/pg/v1/pay${saltKey}`;
  const hash = crypto
    .createHash('sha256')
    .update(stringToHash)
    .digest('hex');
  
  return `${hash}###${saltIndex}`;
}

/**
 * Generate unique merchant transaction ID
 * @param userId - User ID
 * @param prefix - Optional prefix (default: 'TXN')
 * @returns Unique transaction ID
 */
export function generateMerchantTransactionId(userId: string, prefix: string = 'TXN'): string {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  const userPrefix = userId.substring(0, 8).toUpperCase();
  return `${prefix}_${userPrefix}_${timestamp}_${randomStr}`;
}

/**
 * Validate payment amount
 * @param amount - Amount in rupees
 * @param min - Minimum allowed amount
 * @param max - Maximum allowed amount
 * @returns Validation result
 */
export function validatePaymentAmount(
  amount: number,
  min: number = 500,
  max: number = 10000
): { valid: boolean; error?: string } {
  if (!Number.isFinite(amount)) {
    return { valid: false, error: 'Invalid amount' };
  }
  
  if (amount < min) {
    return { valid: false, error: `Minimum payment is ₹${min}` };
  }
  
  if (amount > max) {
    return { valid: false, error: `Maximum payment is ₹${max}` };
  }
  
  if (amount % 1 !== 0) {
    return { valid: false, error: 'Amount must be a whole number' };
  }
  
  return { valid: true };
}

/**
 * Convert rupees to paise for PhonePe API
 * @param rupees - Amount in rupees
 * @returns Amount in paise
 */
export function convertToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees
 * @param paise - Amount in paise
 * @returns Amount in rupees
 */
export function convertToRupees(paise: number): number {
  return paise / 100;
}
