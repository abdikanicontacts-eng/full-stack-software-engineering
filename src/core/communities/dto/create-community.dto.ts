import { IsIn, IsMongoId, IsOptional, IsString, MinLength } from "class-validator";

export class CreateCommunityDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsIn(["estate", "school", "cooperative", "other"])
  type!: string;

  @IsMongoId()
  createdBy!: string;
}
