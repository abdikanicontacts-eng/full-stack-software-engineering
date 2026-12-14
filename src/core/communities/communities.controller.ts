import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ParseObjectIdPipe } from "../common/parse-object-id.pipe";
import { CommunitiesService } from "./communities.service";
import { CreateCommunityDto } from "./dto/create-community.dto";
import { JoinCommunityDto } from "./dto/join-community.dto";

@Controller("communities")
export class CommunitiesController {
  constructor(private readonly communities: CommunitiesService) {}

  @Get()
  findAll(@Query("search") search?: string) {
    return this.communities.findAll(search);
  }

  @Get(":id")
  findOne(@Param("id", ParseObjectIdPipe) id: string) {
    return this.communities.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto) {
    return this.communities.create(dto);
  }

  @Post(":id/members")
  join(
    @Param("id", ParseObjectIdPipe) id: string,
    @Body() dto: JoinCommunityDto,
  ) {
    return this.communities.join(id, dto.userId);
  }
}
