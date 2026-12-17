import { ConflictException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Env } from '../config/env.js';
import { toUserResponse, type UserResponse } from '../users/user.response.js';
import type { UserRecord } from '../users/user.schema.js';
import { EMAIL_TAKEN, UsersService } from '../users/users.service.js';
import type { SignIn, SignUp } from './auth.schemas.js';
import type { JwtPayload } from './jwt.strategy.js';
import { PasswordService } from './password.service.js';

export interface Session {
  accessToken: string;
  /** Seconds until `accessToken` expires. */
  expiresIn: number;
  user: UserResponse;
}

/** Never says which of the two is wrong, or whether the account exists. */
export const MISMATCH = 'That email and password don’t match.';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly expiresIn: number;

  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
    config: ConfigService<Env, true>,
  ) {
    this.expiresIn = config.get('JWT_EXPIRES_IN', { infer: true });
  }

  async signUp({ email, name, password }: SignUp): Promise<Session> {
    // Answers early without spending a hash. The unique index still decides:
    // a request racing this one gets the same 409 from create().
    if (await this.users.existsByEmail(email)) throw new ConflictException(EMAIL_TAKEN);

    const { hash, pepperVersion } = await this.passwords.hash(password);
    const user = await this.users.create({
      email,
      name,
      passwordHash: hash,
      passwordPepperVersion: pepperVersion,
    });
    return this.session(user);
  }

  async signIn({ email, password }: SignIn): Promise<Session> {
    const found = await this.users.findByEmailWithPassword(email);
    // Always hash, user or not: an unknown email takes as long as a wrong password.
    const result = await this.passwords.verify(
      password,
      found ? { hash: found.passwordHash, pepperVersion: found.passwordPepperVersion } : undefined,
    );
    if (!found || !result.ok) throw new UnauthorizedException(MISMATCH);

    if (result.needsRehash) await this.rehash(found, password);
    return this.session(found);
  }

  /** Moves the hash to the current pepper and settings while the password is at hand. */
  private async rehash(user: UserRecord, password: string): Promise<void> {
    try {
      const { hash, pepperVersion } = await this.passwords.hash(password);
      await this.users.updatePassword(user._id, hash, pepperVersion);
    } catch (error) {
      // The old hash still works: the next sign-in tries again.
      this.logger.warn(`Rehash failed for user ${user._id.toString()}: ${String(error)}`);
    }
  }

  private async session(user: UserRecord): Promise<Session> {
    const payload: JwtPayload = { sub: user._id.toString() };
    return {
      accessToken: await this.jwt.signAsync(payload),
      expiresIn: this.expiresIn,
      user: toUserResponse(user),
    };
  }
}
