import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';

import { PrismaService } from '../../../shared/prisma/prisma.service';
import { UserCreateInput, UsersRepository, UserUpdateInput } from '../domain/user.repository';

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  create(input: UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data: input });
  }

  update(id: string, input: UserUpdateInput): Promise<User> {
    return this.prisma.user.update({ where: { id }, data: input });
  }
}

