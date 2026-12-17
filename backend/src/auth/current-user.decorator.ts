import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { UserResponse } from '../users/user.response.js';

/** The user the JWT strategy loaded for this request. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserResponse =>
    context.switchToHttp().getRequest<{ user: UserResponse }>().user,
);
