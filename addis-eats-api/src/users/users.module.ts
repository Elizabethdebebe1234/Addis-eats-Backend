
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { USER_REPOSITORY } from './users.repository';
import { InMemoryUsersRepository } from './in-memory-users.repository';

@Module({
  providers: [
    UsersService,
    {
      provide: USER_REPOSITORY,
      useClass: InMemoryUsersRepository,
    },
  ],
  exports: [USER_REPOSITORY, UsersService],
})
export class UsersModule {}
