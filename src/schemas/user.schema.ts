import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { defaultProfilePic } from './image.schema';
import { RefreshToken } from './refreshToken.schema';
import { ImageDocument } from './image.schema';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true, unique: true })
    userName: string;

    @Prop({ required: true })
    passWdHash: string;

    @Prop({type: Types.ObjectId, ref: 'Image',})
    pic: ImageDocument | Types.ObjectId;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Booking' }] })
    bookingIds: Types.ObjectId[];

    @Prop({type: Types.ObjectId, ref: 'RefreshToken'})
    refreshTokenId: RefreshToken | Types.ObjectId;
}

export const UserSchema = SchemaFactory.createForClass(User);