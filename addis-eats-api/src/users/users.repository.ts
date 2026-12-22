
import { User } from './user.interface';

export const USER_REPOSITORY = 'USER_REPOSITORY';

export interface UsersRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
}
