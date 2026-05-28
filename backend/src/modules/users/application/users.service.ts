import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';

import {
  USERS_REPOSITORY,
  UsersRepository,
  UserUpdateInput
} from '../domain/user.repository';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepository
  ) {}

  async getByIdOrThrow(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  update(id: string, input: UserUpdateInput): Promise<User> {
    return this.usersRepository.update(id, input);
  }
}

