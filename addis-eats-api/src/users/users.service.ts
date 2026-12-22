
import { Inject, Injectable, OnModuleInit } from "@nestjs/common";
import { randomUUID } from "crypto";
import * as argon2 from "argon2";
import { USER_REPOSITORY } from "./users.repository";
import type { UsersRepository } from "./users.repository";
import type { User } from "./user.interface";

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly usersRepository: UsersRepository,
  ) {}

  async onModuleInit() {
    const passwordHash = await argon2.hash("Passw0rd!");

    const testUsers: User[] = [
      {
        id: "customer-1",
        email: "customer1@test.com",
        passwordHash,
        roles: ["customer"],
        refreshTokenHash: null,
      },
      {
        id: "customer-2",
        email: "customer2@test.com",
        passwordHash,
        roles: ["customer"],
        refreshTokenHash: null,
      },
      {
        id: "courier-1",
        email: "courier@test.com",
        passwordHash,
        roles: ["courier"],
        refreshTokenHash: null,
      },
      {
  id: "staff-1",
  email: "staff@test.com",
  passwordHash,
  roles: ["staff"],
  restaurantId: 1,
  refreshTokenHash: null,
},
    ];

    for (const user of testUsers) {
      const existing = await this.usersRepository.findByEmail(user.email);
      if (!existing) {
        await this.usersRepository.save(user);
      }
    }
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async createUser(email: string, passwordHash: string): Promise<User> {
    const user: User = {
      id: randomUUID(),
      email: email.toLowerCase(),
      passwordHash,
      roles: ["customer"],
      refreshTokenHash: null,
    };

    return this.usersRepository.save(user);
  }

  save(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }
}
