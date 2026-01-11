/**
 * Rate Limiting Middleware
 * Prevents API abuse and DDoS attacks
 */

import { NextApiRequest, NextApiResponse } from 'next';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

/**
 * Rate limiting configuration
 */
const RATE_LIMIT_CONFIG = {
  windowMs: 60000, // 1 minute
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later',
  statusCode: 429,
};

/**
 * Get client identifier from request
 */
function getClientId(req: NextApiRequest): string {
  // Try to get IP from various headers (for proxies/load balancers)
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded 
    ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0])
    : req.socket.remoteAddress || 'unknown';
  
  return ip;
}

/**
 * Clean up expired entries from store
 */
function cleanup() {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}

/**
 * Rate limiting middleware
 * @param config - Optional configuration override
 */
export function rateLimit(config?: Partial<typeof RATE_LIMIT_CONFIG>) {
  const options = { ...RATE_LIMIT_CONFIG, ...config };
  
  return async (
    req: NextApiRequest,
    res: NextApiResponse,
    next?: () => void | Promise<void>
  ): Promise<void | NextApiResponse> => {
    const clientId = getClientId(req);
    const now = Date.now();
    
    // Clean up old entries periodically
    if (Math.random() < 0.1) { // 10% chance on each request
      cleanup();
    }
    
    // Initialize or reset if window expired
    if (!store[clientId] || store[clientId].resetTime < now) {
      store[clientId] = {
        count: 0,
        resetTime: now + options.windowMs,
      };
    }
    
    // Increment request count
    store[clientId].count++;
    
    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', options.max.toString());
    res.setHeader('X-RateLimit-Remaining', Math.max(0, options.max - store[clientId].count).toString());
    res.setHeader('X-RateLimit-Reset', new Date(store[clientId].resetTime).toISOString());
    
    // Check if limit exceeded
    if (store[clientId].count > options.max) {
      res.setHeader('Retry-After', Math.ceil((store[clientId].resetTime - now) / 1000).toString());
      return res.status(options.statusCode).json({
        error: options.message,
        retryAfter: Math.ceil((store[clientId].resetTime - now) / 1000),
      });
    }
    
    // Continue to next middleware/handler
    if (next) {
      return next();
    }
  };
}

/**
 * Stricter rate limit for sensitive endpoints (auth, payment)
 */
export const strictRateLimit = rateLimit({
  windowMs: 60000, // 1 minute
  max: 10, // Only 10 requests per minute
  message: 'Too many attempts, please try again in a minute',
});

/**
 * Standard rate limit for general API endpoints
 */
export const standardRateLimit = rateLimit({
  windowMs: 60000, // 1 minute
  max: 100, // 100 requests per minute
});

/**
 * Lenient rate limit for public endpoints
 */
export const lenientRateLimit = rateLimit({
  windowMs: 60000, // 1 minute
  max: 300, // 300 requests per minute
});
