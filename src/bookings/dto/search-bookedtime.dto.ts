import { IsDateString, IsOptional, IsString } from "class-validator";


export class SearchBookedTimeDto {

    @IsString()
    @IsOptional()
    table?: string

    @IsString()
    @IsOptional()
    room?: string

    @IsDateString()
    @IsOptional()
    startTime?: string

    @IsDateString()
    @IsOptional()
    endTime?: string

}