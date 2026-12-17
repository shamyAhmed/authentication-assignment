import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UserResponse } from './user.response.js';

@Controller('users')
export class UsersController {
  /** The signed-in user. Protected by the global JWT guard, like every route not marked @Public(). */
  @Get('me')
  me(@CurrentUser() user: UserResponse): UserResponse {
    return user;
  }
}
