import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type HoldingBookingDocument = HoldingBooking & Document;

@Schema()
export class HoldingBooking {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  amount: number; 

  @Prop({ required: true })
  startTime: Date;

  @Prop({ required: true })
  endTime: Date;

  @Prop({ type: Types.ObjectId, ref: 'BoardGame', required: true })
  boardgameId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
  room: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Table', required: true })
  table: Types.ObjectId;

  @Prop({ required: true, default: Date.now })
  createdAt: Date;

  @Prop()
  stripePaymentIntentId: string;
}

export const HoldingBookingSchema = SchemaFactory.createForClass(HoldingBooking);
HoldingBookingSchema.index({ createdAt: 1 }, { expireAfterSeconds: 10 * 60 });
