import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ImageDocument = Image & Document;

@Schema({ timestamps: true })
export class Image {
  @Prop({ required: true })
  secure_url: string;

  @Prop({ required: true })
  public_id: string;

  @Prop({ required: true })
  version: number;

  @Prop()
  width?: number;

  @Prop()
  height?: number;

  @Prop()
  format?: string;
}

export const ImageSchema = SchemaFactory.createForClass(Image);

export const defaultProfilePic = {
  secure_url:
    'https://res.cloudinary.com/dslmzctpw/image/upload/v1763053255/2abcc44d-5517-4d44-ae3c-7d5430103c4c.png',
  public_id: '2abcc44d-5517-4d44-ae3c-7d5430103c4c',
  version: 1763053255,
  width: 600,
  height: 600,
  format: 'png',
};
