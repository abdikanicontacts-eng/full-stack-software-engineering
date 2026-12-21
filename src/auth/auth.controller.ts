
import {
  Body,
  Controller,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './auth.dto';
import { CreateUserDto } from '../core/users/create-user.dto';
import { Public } from './public.decorator';
import { CurrentUser } from './current-user.decorator';

const REFRESH_COOKIE_NAME = 'refreshToken';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setRefreshCookie(res: Response, token: string) {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SEVEN_DAYS_MS,
      path: '/api/auth',
    });
  }

  @Public()
  @Post('register')
  async register(
    @Body() body: CreateUserDto & { password?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, ...data } =
      await this.authService.register(body);

    this.setRefreshCookie(res, refreshToken);
    return data;
  }

  @Public()
  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, ...data } =
      await this.authService.login(dto.email, dto.password);

    this.setRefreshCookie(res, refreshToken);
    return data;
  }

  @Public()
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];

    const { refreshToken, ...data } =
      await this.authService.refresh(token);

    this.setRefreshCookie(res, refreshToken);
    return data;
  }

  @Post('logout')
  async logout(
    @CurrentUser('userId') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.logout(undefined, userId);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      path: '/api/auth',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return result;
  }
}
