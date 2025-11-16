import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RoomDocument = Room & Document<Types.ObjectId>;;

@Schema()
export class Room {
    @Prop({ required: true })
    number: number;

    @Prop({ required: true })
    totalTables: number;

    @Prop({ type: [{type: Types.ObjectId, ref: 'Table'}], default: []})
    tables: Types.ObjectId[];
}

export const RoomSchema = SchemaFactory.createForClass(Room);