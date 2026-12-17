import { signInSchema, signUpSchema } from './auth.schemas.js';

const valid = { email: '  Ada@Example.COM ', name: '  Ada  ', password: 'Secret#123' };

const errors = (result: { error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  result.error?.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);

describe('signUpSchema', () => {
  it('trims and lowercases the email, trims the name, keeps the password as typed', () => {
    expect(signUpSchema.parse({ ...valid, password: ' Secret#123 ' })).toEqual({
      email: 'ada@example.com',
      name: 'Ada',
      password: ' Secret#123 ',
    });
  });

  it.each([
    ['short', 'password: passwordRules'],
    ['secret#123', 'password: passwordRules'], // no uppercase
    ['SECRET#123', 'password: passwordRules'], // no lowercase
    ['Secret#abc', 'password: passwordRules'], // no number
    ['Secret1234', 'password: passwordRules'], // no symbol
    ['Secret١٢٣#', 'password: passwordRules'], // Arabic-Indic digits don't count
    [`Aa1#${'x'.repeat(125)}`, 'password: passwordTooLong'],
  ])('rejects the password %j', (password, error) => {
    expect(errors(signUpSchema.safeParse({ ...valid, password }))).toEqual([error]);
  });

  it('accepts a symbol from any script', () => {
    expect(signUpSchema.safeParse({ ...valid, password: 'Secret123؟' }).success).toBe(true);
  });

  it('checks the email and the name length', () => {
    expect(errors(signUpSchema.safeParse({ ...valid, email: 'ada@' }))).toEqual(['email: email']);
    expect(errors(signUpSchema.safeParse({ ...valid, name: '  ' }))).toEqual(['name: nameRequired']);
    expect(errors(signUpSchema.safeParse({ ...valid, name: 'Al' }))).toEqual(['name: nameLength']);
    expect(errors(signUpSchema.safeParse({ ...valid, name: 'x'.repeat(51) }))).toEqual(['name: nameLength']);
  });
});

describe('signInSchema', () => {
  it('only requires a password, whatever it looks like', () => {
    expect(signInSchema.safeParse({ email: valid.email, password: 'x' }).success).toBe(true);
    expect(signInSchema.safeParse({ email: valid.email, password: 'x'.repeat(500) }).success).toBe(true);
    expect(errors(signInSchema.safeParse({ email: valid.email, password: '' }))).toEqual([
      'password: passwordRequired',
    ]);
  });
});
