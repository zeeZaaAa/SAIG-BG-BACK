import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UnverifyUserDocument = UnverifyUser & Document;

@Schema({ timestamps: true })
export class UnverifyUser {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true, unique: true })
    userName: string;

    @Prop({ required: true })
    passWdHash: string;

    @Prop({ required: true })
    expireAt: Date;

    @Prop({ required: true })
    verifyTokenHash: string;
}

export const UnverifyUserSchema = SchemaFactory.createForClass(UnverifyUser);
UnverifyUserSchema.index({ createdAt: 1 }, { expireAfterSeconds: 10 * 60 });