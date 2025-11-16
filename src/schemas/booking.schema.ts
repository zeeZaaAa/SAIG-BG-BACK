import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BookingDocument = Booking & Document;

@Schema()
export class Booking {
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

    @Prop({enum: ['paid', 'refunded', 'cancelled'], default: 'paid', required: true })
    status: string;

    @Prop({ required: true })
    stripePaymentIntentId: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
