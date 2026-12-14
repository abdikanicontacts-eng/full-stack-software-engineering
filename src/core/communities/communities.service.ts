import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { CreateCommunityDto } from "./dto/create-community.dto";
import { Community } from "./schemas/community.schema";
import { Membership } from "./schemas/membership.schema";

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private communities: Model<Community>,
    @InjectModel(Membership.name) private memberships: Model<Membership>,
  ) {}

  private slugify(name: string) {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  async create(dto: CreateCommunityDto) {
    try {
      const community = await this.communities.create({
        ...dto,
        slug: this.slugify(dto.name),
      });

      await this.memberships.create({
        user: dto.createdBy,
        community: community._id,
        role: "admin",
      });

      return community;
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException("That name is already taken");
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
      throw new NotFoundException("Community not found");
    }
    return community;
  }

  async join(communityId: string, userId: string) {
    await this.findOne(communityId);
    try {
      return await this.memberships.create({
        user: userId,
        community: communityId,
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException("Already a member");
      }
      throw err;
    }
  }
}
