import { Module } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: getModelToken(User.name),
      useFactory: () =>
        mongoose.models[User.name] || mongoose.model(User.name, UserSchema),
    },
    UsersService,
  ],
  exports: [UsersService, getModelToken(User.name)],
})
export class UsersModule {}
