import { Module } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { Community, CommunitySchema } from './community.schema';
import { Membership, MembershipSchema } from './membership.schema';
import { CommunityRolesGuard } from './community-roles.guard';

@Module({
  controllers: [CommunitiesController],
  providers: [
    {
      provide: getModelToken(Community.name),
      useFactory: () =>
        mongoose.models[Community.name] ||
        mongoose.model(Community.name, CommunitySchema),
    },
    {
      provide: getModelToken(Membership.name),
      useFactory: () =>
        mongoose.models[Membership.name] ||
        mongoose.model(Membership.name, MembershipSchema),
    },
    CommunitiesService,
    CommunityRolesGuard,
  ],
  exports: [
    CommunitiesService,
    getModelToken(Community.name),
    getModelToken(Membership.name),
  ],
})
export class CommunitiesModule {}
