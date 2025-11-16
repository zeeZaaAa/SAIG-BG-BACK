import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TableDocument = Table & Document<Types.ObjectId>;;

@Schema()
export class Table {
    @Prop({ required: true })
    number: number;

    @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
    room: Types.ObjectId;

}

export const TableSchema = SchemaFactory.createForClass(Table);