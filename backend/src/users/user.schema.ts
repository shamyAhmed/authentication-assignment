import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument, Types } from 'mongoose';

/**
 * One document per person. Types are given explicitly: decorator metadata
 * alone can't describe every field type to Mongoose.
 */
@Schema({ collection: 'users', timestamps: true })
export class User {
  /** Trimmed and lowercased before it gets here; the unique index is the real guarantee. */
  @Prop({ type: String, required: true, unique: true, trim: true, lowercase: true })
  email!: string;

  @Prop({ type: String, required: true, trim: true, minlength: 3, maxlength: 50 })
  name!: string;

  /**
   * argon2id hash of HMAC-SHA256(pepper, password). Its salt and cost settings are
   * inside the string. Never selected unless a query asks for it.
   */
  @Prop({ type: String, required: true, select: false })
  passwordHash!: string;

  /** Which pepper `passwordHash` was made with, so the pepper can rotate. */
  @Prop({ type: Number, required: true, select: false })
  passwordPepperVersion!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

export type UserDocument = HydratedDocument<User>;

/** A user as plain data (`.lean()`), with its id. */
export type UserRecord = User & { _id: Types.ObjectId };
