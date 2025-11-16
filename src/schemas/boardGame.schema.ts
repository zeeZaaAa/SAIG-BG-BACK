import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ImageDocument } from './image.schema';

export type BoardGameDocument = BoardGame & Document;

@Schema({ timestamps: true })
export class BoardGame {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  category: string;

  @Prop()
  mechanic: string;

  @Prop()
  amount: number;

  @Prop()
  price: number;

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'Image', required:true })
  pic: Types.ObjectId | ImageDocument;

  @Prop({ default: true })
  is_available: boolean;
}

export const BoardGameSchema = SchemaFactory.createForClass(BoardGame);
