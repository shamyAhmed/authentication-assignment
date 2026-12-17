import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { signInSchema, signUpSchema, type SignIn, type SignUp } from './auth.schemas.js';
import { AuthService, type Session } from './auth.service.js';
import { RateLimit } from '../rate-limit/rate-limit.decorator.js';
import { Public } from './public.decorator.js';

const MINUTE = 60;

/*
 * Counts every attempt, per client address and per email. The email limit stops
 * guessing one account from many addresses; it's generous enough that a stranger
 * can't keep someone out for long.
 */

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** 201 with a session, so a new user is signed in right away. 409 if the email is taken, 429 past the limit. */
  @Post('sign-up')
  @RateLimit({ name: 'sign-up', by: 'ip', limit: 10, windowSeconds: 60 * MINUTE })
  signUp(@Body({ schema: signUpSchema }) body: SignUp): Promise<Session> {
    return this.auth.signUp(body);
  }

  /** 200: signing in creates nothing. 401 for any wrong email or password, 429 past the limits. */
  @Post('sign-in')
  @RateLimit(
    { name: 'sign-in', by: 'ip', limit: 20, windowSeconds: 15 * MINUTE },
    { name: 'sign-in', by: 'email', limit: 10, windowSeconds: 15 * MINUTE },
  )
  @HttpCode(HttpStatus.OK)
  signIn(@Body({ schema: signInSchema }) body: SignIn): Promise<Session> {
    return this.auth.signIn(body);
  }
}
