import { User, UserRole } from '@prisma/client';

export type UserCreateInput = {
  email: string;
  fullName: string;
  phone?: string | null;
  passwordHash: string;
  role?: UserRole;
};

export type UserUpdateInput = {
  fullName?: string;
  phone?: string | null;
  role?: UserRole;
  isActive?: boolean;
};

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export interface UsersRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(input: UserCreateInput): Promise<User>;
  update(id: string, input: UserUpdateInput): Promise<User>;
}

