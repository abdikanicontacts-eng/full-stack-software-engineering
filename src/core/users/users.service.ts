
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly users: Model<UserDocument>,
  ) {}

  async create(dto: CreateUserDto) {
    try {
      const passwordHash = await bcrypt.hash(dto.password, 10);

      const user = await this.users.create({
        email: dto.email.toLowerCase().trim(),
        displayName: dto.displayName.trim(),
        role: 'member',
        profile: {
          bio: dto.profile?.bio ?? '',
          location: dto.profile?.location ?? '',
          skills: (dto.profile?.skills ?? []).map((skill) => ({
            name: skill.name,
            verified: skill.verified ?? false,
            source: skill.source ?? 'self',
          })),
        },
        passwordHash,
        refreshTokenHash: null,
      });

      return {
        id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        profile: user.profile,
      };
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException(
          'User with this email already exists',
        );
      }
      throw err;
    }
  }

  async findOne(id: string) {
    const user = await this.users.findById(id).lean();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
