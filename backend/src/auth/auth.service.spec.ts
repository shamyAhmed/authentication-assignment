import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import type { UsersService, UserWithPassword } from '../users/users.service.js';
import { AuthService, MISMATCH } from './auth.service.js';
import type { PasswordService } from './password.service.js';

const user: UserWithPassword = {
  _id: new Types.ObjectId(),
  email: 'ada@example.com',
  name: 'Ada',
  passwordHash: '$argon2id$stored',
  passwordPepperVersion: 1,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

function setup() {
  const users = {
    existsByEmail: vi.fn().mockResolvedValue(false),
    create: vi.fn().mockResolvedValue(user),
    findByEmailWithPassword: vi.fn().mockResolvedValue(user),
    updatePassword: vi.fn().mockResolvedValue(undefined),
  };
  const passwords = {
    hash: vi.fn().mockResolvedValue({ hash: '$argon2id$new', pepperVersion: 2 }),
    verify: vi.fn().mockResolvedValue({ ok: true, needsRehash: false }),
  };
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token') };
  const config = { get: () => 86_400 };
  const auth = new AuthService(
    users as unknown as UsersService,
    passwords as unknown as PasswordService,
    jwt as unknown as JwtService,
    config as unknown as ConfigService as never,
  );
  return { auth, users, passwords, jwt };
}

const session = {
  accessToken: 'signed.token',
  expiresIn: 86_400,
  user: { id: user._id.toString(), email: 'ada@example.com', name: 'Ada', createdAt: '2026-01-01T00:00:00.000Z' },
};

describe('AuthService.signUp', () => {
  it('hashes the password, stores the hash with its pepper version and signs in', async () => {
    const { auth, users, jwt } = setup();
    await expect(auth.signUp({ email: user.email, name: 'Ada', password: 'Secret#123' })).resolves.toEqual(session);
    expect(users.create).toHaveBeenCalledWith({
      email: user.email,
      name: 'Ada',
      passwordHash: '$argon2id$new',
      passwordPepperVersion: 2,
    });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user._id.toString() });
  });

  it('refuses a taken email before hashing', async () => {
    const { auth, users, passwords } = setup();
    users.existsByEmail.mockResolvedValue(true);
    await expect(auth.signUp({ email: user.email, name: 'Ada', password: 'Secret#123' })).rejects.toThrow(
      ConflictException,
    );
    expect(passwords.hash).not.toHaveBeenCalled();
    expect(users.create).not.toHaveBeenCalled();
  });
});

describe('AuthService.signIn', () => {
  it('returns a session without the password hash', async () => {
    const { auth } = setup();
    const result = await auth.signIn({ email: user.email, password: 'Secret#123' });
    expect(result).toEqual(session);
    expect(JSON.stringify(result)).not.toContain('argon2');
  });

  it('checks a password even when no user matches, and answers like a wrong password', async () => {
    const { auth, users, passwords } = setup();
    users.findByEmailWithPassword.mockResolvedValue(null);
    passwords.verify.mockResolvedValue({ ok: false, needsRehash: false });

    await expect(auth.signIn({ email: 'nobody@example.com', password: 'x' })).rejects.toThrow(
      new UnauthorizedException(MISMATCH),
    );
    expect(passwords.verify).toHaveBeenCalledWith('x', undefined);
  });

  it('answers a wrong password with the same message', async () => {
    const { auth, passwords } = setup();
    passwords.verify.mockResolvedValue({ ok: false, needsRehash: false });
    await expect(auth.signIn({ email: user.email, password: 'wrong' })).rejects.toThrow(
      new UnauthorizedException(MISMATCH),
    );
  });

  it('moves an old hash to the current pepper while the password is at hand', async () => {
    const { auth, users, passwords } = setup();
    passwords.verify.mockResolvedValue({ ok: true, needsRehash: true });
    await auth.signIn({ email: user.email, password: 'Secret#123' });
    expect(users.updatePassword).toHaveBeenCalledWith(user._id, '$argon2id$new', 2);
  });

  it('still signs in when the rehash fails', async () => {
    const { auth, users, passwords } = setup();
    passwords.verify.mockResolvedValue({ ok: true, needsRehash: true });
    users.updatePassword.mockRejectedValue(new Error('database down'));
    await expect(auth.signIn({ email: user.email, password: 'Secret#123' })).resolves.toEqual(session);
  });
});
