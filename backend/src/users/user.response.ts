import type { UserRecord } from './user.schema.js';

/** The user as the API returns it (the contract's User shape). Never the password hash. */
export interface UserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export function toUserResponse(user: UserRecord): UserResponse {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
  };
}
