import { IsString, IsNotEmpty, IsDateString } from "class-validator";

export class CreateHoldingBookingDto {
    @IsDateString()
    @IsNotEmpty()
    startTime: string;

    @IsDateString()
    @IsNotEmpty()
    endTime: string;

    @IsString()
    @IsNotEmpty()
    boardgameId: string;

    @IsString()
    @IsNotEmpty()
    room: string;

    @IsString()
    @IsNotEmpty()
    table: string;
}
