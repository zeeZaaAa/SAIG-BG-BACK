import { IsNumber, IsNotEmpty, IsOptional } from "class-validator";

export class UpdateRoomDto {
    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    number?: number;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    totalTables?: number;
}
