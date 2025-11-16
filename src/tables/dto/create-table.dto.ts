import { IsNumber, IsNotEmpty, IsString } from "class-validator";

export class CreateTableDto {
    @IsNumber()
    @IsNotEmpty()
    number: number;

    @IsString()
    @IsNotEmpty()
    room: string;
}
