import 'dotenv/config';
import { Module, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import mongoose from 'mongoose';
import { CommunitiesModule } from './core/communities/communities.module';
import { UsersModule } from './core/users/users.module';

@Module({
  imports: [CommunitiesModule, UsersModule],
  providers: [
    {
      provide: 'MONGOOSE_CONNECTION',
      useFactory: async () => {
        const conn = await mongoose.connect(process.env.MONGODB_URI!);
        console.log('MongoDB connected');
        return conn.connection;
      },
    },
  ],
  exports: ['MONGOOSE_CONNECTION'],
})
export class AppModule implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI!);
      console.log('MongoDB connected');
    }
  }

  async onModuleDestroy() {
    await mongoose.disconnect();
  }
}
