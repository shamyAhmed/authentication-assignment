import type { ConfigService } from '@nestjs/config';
import { PasswordService } from './password.service.js';

const V1 = 'a'.repeat(40);
const V2 = 'b'.repeat(40);

async function service(peppers: Record<number, string>): Promise<PasswordService> {
  const map = new Map(Object.entries(peppers).map(([version, pepper]) => [Number(version), pepper]));
  const config = { get: () => map } as unknown as ConfigService;
  const passwords = new PasswordService(config as never);
  await passwords.onModuleInit();
  return passwords;
}

describe('PasswordService', () => {
  it('hashes with argon2id and a fresh salt, never storing the password', async () => {
    const passwords = await service({ 1: V1 });
    const first = await passwords.hash('Secret#123');
    const second = await passwords.hash('Secret#123');

    expect(first.hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(first.hash).not.toBe(second.hash);
    expect(first.hash).not.toContain('Secret#123');
    expect(first.pepperVersion).toBe(1);
  });

  it('verifies the right password only', async () => {
    const passwords = await service({ 1: V1 });
    const stored = await passwords.hash('Secret#123');

    expect(await passwords.verify('Secret#123', stored)).toEqual({ ok: true, needsRehash: false });
    expect(await passwords.verify('secret#123', stored)).toEqual({ ok: false, needsRehash: false });
  });

  it('fails for a missing user without throwing', async () => {
    const passwords = await service({ 1: V1 });
    expect(await passwords.verify('Secret#123', undefined)).toEqual({ ok: false, needsRehash: false });
  });

  it('depends on the pepper: the same hash fails under another pepper', async () => {
    const stored = await (await service({ 1: V1 })).hash('Secret#123');
    const otherPepper = await service({ 1: V2 });
    expect((await otherPepper.verify('Secret#123', stored)).ok).toBe(false);
  });

  it('after a rotation, verifies old hashes and asks for a rehash with the newest pepper', async () => {
    const before = await (await service({ 1: V1 })).hash('Secret#123');
    const rotated = await service({ 1: V1, 2: V2 });

    expect(await rotated.verify('Secret#123', before)).toEqual({ ok: true, needsRehash: true });
    const after = await rotated.hash('Secret#123');
    expect(after.pepperVersion).toBe(2);
    expect(await rotated.verify('Secret#123', after)).toEqual({ ok: true, needsRehash: false });
  });

  it('rejects a hash whose pepper version is no longer configured', async () => {
    const before = await (await service({ 1: V1 })).hash('Secret#123');
    const withoutV1 = await service({ 2: V2 });
    expect((await withoutV1.verify('Secret#123', before)).ok).toBe(false);
  });
});
