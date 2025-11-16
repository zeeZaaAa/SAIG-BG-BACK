import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { RefreshToken } from './refreshToken.schema';

export type AdminDocument = Admin & Document;

@Schema()
export class Admin {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    passWdHash: string;

    @Prop({ type: Types.ObjectId, ref: 'RefreshToken'})
    refreshTokenId: RefreshToken | Types.ObjectId;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);