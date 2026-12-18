import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { COMMUNITY_ROLES_KEY } from './community-roles.decorator';
import { Membership, MembershipDocument } from './membership.schema';

@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<
      Array<'admin' | 'member'>
    >(COMMUNITY_ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;
    const communityId = request.params?.id;

    if (!userId || !Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(communityId)) {
      throw new ForbiddenException('Access denied');
    }

    const membership = await this.membershipModel
      .findOne({
        communityId: new Types.ObjectId(communityId),
        userId: new Types.ObjectId(userId),
      })
      .lean();

    if (!membership || !requiredRoles.includes(membership.role)) {
      throw new ForbiddenException('Only community admins can perform this action');
    }

    return true;
  }
}
