import { createHash } from 'node:crypto';
import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { RATE_LIMIT, type RateLimitRule } from './rate-limit.decorator.js';
import { RateLimitService } from './rate-limit.service.js';

export const TOO_MANY_ATTEMPTS = 'Too many attempts. Try again later.';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly limits: RateLimitService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rules = this.reflector.getAllAndOverride<RateLimitRule[] | undefined>(RATE_LIMIT, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!rules?.length) return true;

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();

    let retryAfter = 0;
    for (const rule of rules) {
      const subject = this.subject(rule, request);
      // No email in the body: nothing to count (validation answers 400 next).
      if (subject === undefined) continue;
      try {
        const { count, resetIn } = await this.limits.hit(`rate-limit:${rule.name}:${rule.by}:${subject}`, rule.windowSeconds);
        if (count > rule.limit) retryAfter = Math.max(retryAfter, resetIn);
      } catch (error) {
        // Fail open: a Redis outage must not stop everyone from signing in.
        this.logger.error(`Rate limit "${rule.name}" not checked: ${String(error)}`);
      }
    }

    if (retryAfter > 0) {
      http.getResponse<Response>().setHeader('Retry-After', String(retryAfter));
      throw new HttpException(TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }

  /**
   * The counted value. Guards run before validation, so the body is raw: the email
   * is normalized like the schema does, and hashed so Redis holds no addresses.
   */
  private subject(rule: RateLimitRule, request: Request): string | undefined {
    if (rule.by === 'ip') return request.ip ?? 'unknown';
    const email: unknown = (request.body as { email?: unknown } | undefined)?.email;
    if (typeof email !== 'string' || email.trim() === '') return undefined;
    return createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  }
}
