
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../core/users/schemas/user.schema';
import { CreateUserDto } from '../core/users/create-user.dto';

@Injectable()
export class AuthService {
  private readonly accessSecret =
    process.env.JWT_ACCESS_SECRET || 'dev_access_secret';

  private readonly refreshSecret =
    process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret';

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @Inject(JwtService)
    private readonly jwtService: JwtService,
  ) {}

  private async issueTokens(
    userId: string,
    email: string,
    role: string,
  ) {
    const payload = {
      sub: userId,
      email,
      role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.accessSecret,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.refreshSecret,
        expiresIn: '7d',
      }),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await this.userModel.findByIdAndUpdate(userId, {
      refreshTokenHash,
    });

    return { accessToken, refreshToken };
  }

  async register(
    dto: CreateUserDto & {
      password?: string;
      displayName?: string;
    },
  ) {
    if (!dto.password) {
      throw new BadRequestException('Password is required');
    }

    const email = dto.email.toLowerCase().trim();

    const existing = await this.userModel.findOne({ email }).lean();

    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const displayName =
      dto.displayName?.trim() ||
      (dto.profile as any)?.name?.trim() ||
      email.split('@')[0];

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const created = await this.userModel.create({
      email,
      displayName,
      role: 'member',
      profile: {
        bio: dto.profile?.bio ?? '',
        location: (dto.profile as any)?.location ?? '',
        skills: [],
      },
      passwordHash,
      refreshTokenHash: null,
    });

    const tokens = await this.issueTokens(
      created._id.toString(),
      created.email,
      created.role,
    );

    return {
      user: {
        id: created._id.toString(),
        email: created.email,
        displayName: created.displayName,
        role: created.role,
        profile: created.profile,
      },
      ...tokens,
    };
  }

  async login(emailInput: string, password: string) {
    const email = emailInput.toLowerCase().trim();

    const user = await this.userModel
      .findOne({ email })
      .select('+passwordHash +refreshTokenHash');

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueTokens(
      user._id.toString(),
      user.email,
      user.role,
    );

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    let decoded: {
      sub: string;
      email: string;
      role: string;
    };

    try {
      decoded = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired refresh token',
      );
    }

    const user = await this.userModel
      .findById(decoded.sub)
      .select('+refreshTokenHash');

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    const matches = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    );

    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.issueTokens(
      user._id.toString(),
      user.email,
      user.role,
    );

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async logout(refreshToken?: string, userId?: string) {
    let targetUserId = userId;

    if (!targetUserId && refreshToken) {
      try {
        const decoded = await this.jwtService.verifyAsync<{
          sub: string;
        }>(refreshToken, {
          secret: this.refreshSecret,
        });

        targetUserId = decoded.sub;
      } catch {
        // Cookie-ga waa la nadiifin karaa xitaa haddii token-ku dhacay.
      }
    }

    if (targetUserId) {
      await this.userModel.findByIdAndUpdate(targetUserId, {
        refreshTokenHash: null,
      });
    }

    return { message: 'Logged out' };
  }
}
