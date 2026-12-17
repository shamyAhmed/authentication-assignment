import { createHmac } from 'node:crypto';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { argon2id, hash, needsRehash, verify, type HashOptions } from 'argon2';
import type { Env } from '../config/env.js';

/**
 * argon2id at OWASP's recommended minimum (19 MiB, 2 passes, 1 lane): about 20 ms
 * a hash. Memory is per concurrent hash, so this also bounds what a burst of
 * sign-ins can take. Raising it later is safe: older hashes are redone at sign-in.
 */
const ARGON2 = { type: argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 } satisfies HashOptions;

export interface StoredPassword {
  hash: string;
  pepperVersion: number;
}

export interface Verification {
  ok: boolean;
  /** The hash should be redone: an older pepper or older argon2 settings. */
  needsRehash: boolean;
}

/**
 * Passwords are hashed in two steps:
 * 1. HMAC-SHA256 keyed with the pepper, a secret kept outside the database, so a
 *    stolen database alone can't be cracked offline. HMAC rather than
 *    sha256(password + pepper): it's the standard keyed hash, with no ambiguity
 *    about where the password ends and the pepper begins.
 * 2. argon2id with a random salt (argon2 makes it and stores it in the hash), so
 *    equal passwords never share a hash and every guess is slow.
 *
 * The pepper version is stored with each hash (PASSWORD_PEPPER_V<n>), so peppers
 * can rotate: old versions stay configured until no hash uses them.
 */
@Injectable()
export class PasswordService implements OnModuleInit {
  private readonly logger = new Logger(PasswordService.name);
  private readonly peppers: ReadonlyMap<number, string>;
  private readonly currentVersion: number;
  /** Checked when there's nothing to check, so every failure takes the same time. */
  private dummy!: string;

  constructor(config: ConfigService<Env, true>) {
    this.peppers = config.get('PASSWORD_PEPPERS', { infer: true });
    this.currentVersion = Math.max(...this.peppers.keys());
  }

  async onModuleInit(): Promise<void> {
    this.dummy = (await this.hash('never matches: only spends the time of a real check')).hash;
  }

  async hash(password: string): Promise<StoredPassword> {
    return {
      hash: await hash(this.prehash(password, this.currentVersion), ARGON2),
      pepperVersion: this.currentVersion,
    };
  }

  /** Pass `undefined` when no user was found: the work done is the same either way. */
  async verify(password: string, stored: StoredPassword | undefined): Promise<Verification> {
    if (stored && !this.peppers.has(stored.pepperVersion)) {
      this.logger.error(
        `Pepper version ${stored.pepperVersion} isn't configured (PASSWORD_PEPPER_V${stored.pepperVersion}): its users can't sign in`,
      );
    }
    const usable = stored && this.peppers.has(stored.pepperVersion) ? stored : undefined;
    const matches = await verify(
      usable?.hash ?? this.dummy,
      this.prehash(password, usable?.pepperVersion ?? this.currentVersion),
    );
    const ok = usable !== undefined && matches;
    return {
      ok,
      needsRehash:
        ok && (usable.pepperVersion !== this.currentVersion || needsRehash(usable.hash, ARGON2)),
    };
  }

  private prehash(password: string, pepperVersion: number): Buffer {
    const pepper = this.peppers.get(pepperVersion) as string;
    return createHmac('sha256', pepper).update(password, 'utf8').digest();
  }
}
