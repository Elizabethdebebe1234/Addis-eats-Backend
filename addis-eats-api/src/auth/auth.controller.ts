
import {
  Body,
  Controller,
  HttpCode,
  Post,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import {
  IsEmail,
  IsString,
  MinLength,
} from "class-validator";

import { AuthService } from "./auth.service";
import { Public } from "../common/decorators/public.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";

class AuthDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

interface AuthenticatedUser {
  id: string;
  email: string;
  roles: string[];
  restaurantId?: number;
}

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Public()
  @Post("register")
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  register(@Body() body: AuthDto) {
    return this.authService.register(
      body.email,
      body.password,
    );
  }

  @Public()
  @Post("login")
  @Throttle({ default: { limit: 5, ttl: 900000 } })
  login(@Body() body: AuthDto) {
    return this.authService.login(
      body.email,
      body.password,
    );
  }

  @Post("logout")
  @HttpCode(204)
  async logout(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.authService.logout(user.id);
  }
}
