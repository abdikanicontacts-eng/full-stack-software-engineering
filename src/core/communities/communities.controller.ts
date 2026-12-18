import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { CurrentUser } from '../../auth/current-user.decorator';
import { Public } from '../../auth/public.decorator';
import { CommunityRoles } from './community-roles.decorator';
import { CommunityRolesGuard } from './community-roles.guard';

@Controller('api/communities')
export class CommunitiesController {
  constructor(private readonly communities: CommunitiesService) {}

  @Public()
  @Get()
  findAll(@Query('search') search?: string) {
    return this.communities.findAll(search);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.communities.findOne(id);
  }

  @Post()
  create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateCommunityDto,
  ) {
    return this.communities.create(dto, userId);
  }

  @Post(':id/members')
  join(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.communities.join(id, userId);
  }

  @Patch(':id')
  @CommunityRoles('admin')
  @UseGuards(CommunityRolesGuard)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: Partial<CreateCommunityDto>,
  ) {
    return this.communities.update(id, dto);
  }
}
