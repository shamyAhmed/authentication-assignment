import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, mongo } from 'mongoose';
import { User, type UserRecord } from './user.schema.js';

export interface NewUser {
  email: string;
  name: string;
  passwordHash: string;
  passwordPepperVersion: number;
}

export type UserWithPassword = UserRecord & Pick<User, 'passwordHash' | 'passwordPepperVersion'>;

export const EMAIL_TAKEN = 'An account with this email already exists.';

/** MongoDB's duplicate key error: a unique index refused the write. */
const DUPLICATE_KEY = 11000;

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  async existsByEmail(email: string): Promise<boolean> {
    return (await this.users.exists({ email })) !== null;
  }

  /** Throws ConflictException when the email is taken, even by a request racing this one. */
  async create(user: NewUser): Promise<UserRecord> {
    try {
      const created = await this.users.create(user);
      return created.toObject();
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY) {
        throw new ConflictException(EMAIL_TAKEN);
      }
      throw error;
    }
  }

  /** For sign-in only: the one query that reads the password hash. */
  async findByEmailWithPassword(email: string): Promise<UserWithPassword | null> {
    return this.users
      .findOne({ email })
      .select('+passwordHash +passwordPepperVersion')
      .lean<UserWithPassword>()
      .exec();
  }

  async findById(id: string): Promise<UserRecord | null> {
    if (!isValidObjectId(id)) return null;
    return this.users.findById(id).lean<UserRecord>().exec();
  }

  async updatePassword(id: UserRecord['_id'], passwordHash: string, passwordPepperVersion: number): Promise<void> {
    await this.users.updateOne({ _id: id }, { passwordHash, passwordPepperVersion }).exec();
  }
}
