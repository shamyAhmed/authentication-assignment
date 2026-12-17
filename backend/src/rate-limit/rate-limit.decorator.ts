import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RateLimitGuard } from './rate-limit.guard.js';

export interface RateLimitRule {
  /** Names the counter, e.g. "sign-in". Rules with the same name share it. */
  name: string;
  /** What is counted: the client's address, or the email in the request body. */
  by: 'ip' | 'email';
  /** Requests allowed per window. */
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMIT = 'rateLimit';

/** Limits a route; every rule must pass. Past a limit: 429 with Retry-After. */
export const RateLimit = (...rules: RateLimitRule[]) =>
  applyDecorators(SetMetadata(RATE_LIMIT, rules), UseGuards(RateLimitGuard));
