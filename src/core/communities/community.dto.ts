export class CreateCommunityDto {
  name!: string;
  description?: string;
  type?: string;
  userId?: string;
}

export class AddMemberDto {
  userId!: string;
}
