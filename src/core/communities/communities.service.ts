import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import mongoose, { Types } from 'mongoose';
import { AddMemberDto, CreateCommunityDto } from './community.dto';
import { Community, CommunitySchema } from './community.schema';
import { Membership, MembershipSchema } from './membership.schema';

@Injectable()
export class CommunitiesService {
  private readonly communityModel =
    mongoose.models.Community ||
    mongoose.model(Community.name, CommunitySchema as any);

  private readonly membershipModel =
    mongoose.models.Membership ||
    mongoose.model(Membership.name, MembershipSchema as any);

  private toSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async findAll(search?: string) {
    if (!search) {
      return this.communityModel.find().lean().exec();
    }

    return this.communityModel
      .find({ $text: { $search: search } })
      .lean()
      .exec();
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id).lean().exec();
    if (!community) {
      throw new NotFoundException(`Community with ID ${id} not found`);
    }
    return community;
  }

  async create(data: CreateCommunityDto) {
    const slug = this.toSlug(data.name);

    try {
      const created = await this.communityModel.create({
        name: data.name,
        slug,
        description: data.description ?? '',
        type: data.type ?? 'general',
      });

      if (data.userId) {
        await this.membershipModel.create({
          communityId: created._id,
          userId: new Types.ObjectId(data.userId),
          role: 'admin',
        });
      }

      return created.toObject();
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Community with this slug already exists');
      }
      throw error;
    }
  }

  async addMember(communityId: string, dto: AddMemberDto) {
    const community = await this.communityModel.findById(communityId).lean().exec();
    if (!community) {
      throw new NotFoundException(`Community with ID ${communityId} not found`);
    }

    try {
      const membership = await this.membershipModel.create({
        communityId: new Types.ObjectId(communityId),
        userId: new Types.ObjectId(dto.userId),
        role: 'member',
      });
      return membership.toObject();
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('User is already a member of this community');
      }
      throw error;
    }
  }
}
