import 'dotenv/config';
import dns from 'node:dns';
import { Global, Module, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import mongoose from 'mongoose';
import { CommunitiesModule } from './core/communities/communities.module';
import { UsersModule } from './core/users/users.module';
import { AuthModule } from './auth/auth.module';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGO_OPTS = { autoSelectFamily: false };

@Global()
@Module({
  imports: [CommunitiesModule, UsersModule, AuthModule],
  providers: [
    {
      provide: 'MONGOOSE_CONNECTION',
      useFactory: async () => {
        if (mongoose.connection.readyState !== 1) {
          await mongoose.connect(process.env.MONGODB_URI!, MONGO_OPTS);
        }
        console.log('MongoDB connected');
        return mongoose.connection;
      },
    },
  ],
  exports: ['MONGOOSE_CONNECTION'],
})
export class AppModule implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI!, MONGO_OPTS);
    }
  }

  async onModuleDestroy() {
    await mongoose.disconnect();
  }
}
