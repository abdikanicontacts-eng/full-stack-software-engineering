import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import mongoose from 'mongoose';
import { CreateUserDto } from './create-user.dto';
import { User, UserSchema } from './user.schema';

@Injectable()
export class UsersService {
  private readonly userModel =
    mongoose.models.User || mongoose.model(User.name, UserSchema as any);

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const created = await this.userModel.create(createUserDto);
      return created.toObject() as unknown as User;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById(id).lean().exec();
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user as unknown as User;
  }
}
