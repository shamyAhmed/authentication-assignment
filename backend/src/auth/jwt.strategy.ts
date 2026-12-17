import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Env } from '../config/env.js';
import { toUserResponse, type UserResponse } from '../users/user.response.js';
import { UsersService } from '../users/users.service.js';

export interface JwtPayload {
  /** The user's id. Nothing else goes in the token: user data would go stale. */
  sub: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService<Env, true>,
    private readonly users: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get('JWT_SECRET', { infer: true }),
      algorithms: ['HS256'],
      ignoreExpiration: false,
    });
  }

  /**
   * Runs after the signature and expiry check. Loads the user on every request,
   * so a deleted user's token stops working at once.
   */
  async validate(payload: Partial<JwtPayload>): Promise<UserResponse> {
    const user = typeof payload.sub === 'string' ? await this.users.findById(payload.sub) : null;
    if (!user) throw new UnauthorizedException();
    return toUserResponse(user);
  }
}
