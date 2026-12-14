import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CommunityDocument = HydratedDocument<Community>;

@Schema({ timestamps: true })
export class Community {
  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  slug!: string;

  @Prop({ type: String, default: '', trim: true })
  description!: string;

  @Prop({ type: String, default: 'general', trim: true })
  type!: string;
}

export const CommunitySchema = SchemaFactory.createForClass(Community);

CommunitySchema.index({ name: 'text', description: 'text' });
