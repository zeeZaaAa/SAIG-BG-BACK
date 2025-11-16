import { IsNumber, IsNotEmpty, IsString, IsOptional } from "class-validator";

export class UpdateTableDto {
    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    number?: number;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    room?: string;
}
