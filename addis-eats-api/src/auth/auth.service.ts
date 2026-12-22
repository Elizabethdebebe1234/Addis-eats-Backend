import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { UsersService } from "../users/users.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(email: string, password: string) {
    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await argon2.hash(password);
    const user = await this.usersService.createUser(email, passwordHash);

    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (
      !user ||
      !(await argon2.verify(user.passwordHash, password))
    ) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        roles: user.roles,
        restaurantId: user.restaurantId,
      },
      {
        secret: this.configService.getOrThrow<string>(
          "JWT_ACCESS_SECRET",
        ),
        expiresIn: "15m",
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id },
      {
        secret: this.configService.getOrThrow<string>(
          "JWT_REFRESH_SECRET",
        ),
        expiresIn: "7d",
      },
    );

    const refreshTokenHash = await argon2.hash(refreshToken);

    await this.usersService.save({
      ...user,
      refreshTokenHash,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: string): Promise<void> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    await this.usersService.save({
      ...user,
      refreshTokenHash: null,
    });
  }
}