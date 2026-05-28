import { Module } from '@nestjs/common';

import { PrismaModule } from '../../shared/prisma/prisma.module';

import { UsersService } from './application/users.service';
import { USERS_REPOSITORY } from './domain/user.repository';
import { PrismaUsersRepository } from './infrastructure/prisma-users.repository';
import { UsersController } from './infrastructure/users.controller';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: USERS_REPOSITORY, useClass: PrismaUsersRepository }
  ],
  exports: [UsersService, USERS_REPOSITORY]
})
export class UsersModule {}