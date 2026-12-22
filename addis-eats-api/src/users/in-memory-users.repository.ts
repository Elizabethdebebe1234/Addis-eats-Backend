
import { User } from './user.interface';
import { UsersRepository } from './users.repository';

export class InMemoryUsersRepository implements UsersRepository {
  private users: User[] = [];

  async findByEmail(email: string): Promise<User | null> {
    return (
      this.users.find(
        (user) => user.email.toLowerCase() === email.toLowerCase(),
      ) ?? null
    );
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async save(user: User): Promise<User> {
    const index = this.users.findIndex((item) => item.id === user.id);

    if (index >= 0) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }

    return user;
  }
}
