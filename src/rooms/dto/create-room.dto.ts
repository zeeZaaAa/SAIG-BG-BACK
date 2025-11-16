import { IsNumber, IsNotEmpty } from "class-validator";

export class CreateRoomDto {
    @IsNumber()
    @IsNotEmpty()
    number: number;

    @IsNumber()
    @IsNotEmpty()
    totalTables: number;
}
