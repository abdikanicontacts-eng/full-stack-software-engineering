import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateCommunityDto } from './dto/create-community.dto';
import { Community, CommunityDocument } from './community.schema';
import { Membership, MembershipDocument } from './membership.schema';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communities: Model<CommunityDocument>,
    @InjectModel(Membership.name)
    private readonly memberships: Model<MembershipDocument>,
  ) {}

  private slugify(name: string) {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  async create(dto: CreateCommunityDto & { createdBy?: string }, userId: string) {
    const { createdBy: _ignored, ...safeDto } = dto;
    try {
      const community = await this.communities.create({
        ...safeDto,
        slug: this.slugify(safeDto.name),
      });

      await this.memberships.create({
        userId: new Types.ObjectId(userId),
        communityId: community._id,
        role: 'admin',
      });

      return community;
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException('That name is already taken');
      }
      throw err;
    }
  }

  findAll(search?: string) {
    const filter = search ? { $text: { $search: search } } : {};
    return this.communities.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  }

  async findOne(id: string) {
    const community = await this.communities.findById(id).lean();
    if (!community) {
      throw new NotFoundException('Community not found');
    }
    return community;
  }

  async join(communityId: string, userId: string) {
    await this.findOne(communityId);
    try {
      return await this.memberships.create({
        userId: new Types.ObjectId(userId),
        communityId: new Types.ObjectId(communityId),
        role: 'member',
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException('Already a member');
      }
      throw err;
    }
  }

  async update(id: string, dto: Partial<CreateCommunityDto>) {
    const updatePayload: Record<string, any> = { ...dto };
    if (dto.name) {
      updatePayload.slug = this.slugify(dto.name);
    }

    const updated = await this.communities
      .findByIdAndUpdate(id, updatePayload, { new: true })
      .lean();

    if (!updated) {
      throw new NotFoundException('Community not found');
    }
    return updated;
  }
}
