export class CreateProfileDto {
  name!: string;
  bio?: string;
  avatarUrl?: string;
}

export class CreateUserDto {
  email!: string;
  profile!: CreateProfileDto;
  skills?: string[];
}
