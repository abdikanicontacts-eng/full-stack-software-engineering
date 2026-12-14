import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { CreateUserDto } from "./dto/create-user.dto";
import { User } from "./schemas/user.schema";

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  async create(dto: CreateUserDto) {
    try {
      return await this.users.create(dto);
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException("User with this email already exists");
      }
      throw err;
    }
  }

  async findOne(id: string) {
    const user = await this.users.findById(id).lean();
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user;
  }
}
