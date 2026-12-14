import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

@Schema({ _id: false })
export class Skill {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ default: false })
  verified!: boolean;

  @Prop({ default: "self" })
  source!: string;
}
export const SkillSchema = SchemaFactory.createForClass(Skill);

@Schema({ _id: false })
export class Profile {
  @Prop({ default: "", maxlength: 500 })
  bio!: string;

  @Prop({ default: "" })
  location!: string;

  @Prop({ type: [SkillSchema], default: [] })
  skills!: Skill[];
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true, trim: true })
  displayName!: string;

  @Prop({ enum: ["member", "admin"], default: "member" })
  role!: string;

  @Prop({ type: ProfileSchema, default: () => ({}) })
  profile!: Profile;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
