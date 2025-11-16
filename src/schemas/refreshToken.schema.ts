import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RefreshTokenDocument = RefreshToken & Document;

@Schema()
export class RefreshToken{
    @Prop({types: Types.ObjectId, ref:'User', required: true})
    userId : Types.ObjectId;

    @Prop({required: true})
    hashToken: string;

    @Prop({default: Date.now})
    createdAt: Date;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);