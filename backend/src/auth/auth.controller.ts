import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { signInSchema, signUpSchema, type SignIn, type SignUp } from './auth.schemas.js';
import { AuthService, type Session } from './auth.service.js';
import { Public } from './public.decorator.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** 201 with a session, so a new user is signed in right away. 409 if the email is taken. */
  @Post('sign-up')
  signUp(@Body({ schema: signUpSchema }) body: SignUp): Promise<Session> {
    return this.auth.signUp(body);
  }

  /** 200: signing in creates nothing. 401 for any wrong email or password. */
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  signIn(@Body({ schema: signInSchema }) body: SignIn): Promise<Session> {
    return this.auth.signIn(body);
  }
}
