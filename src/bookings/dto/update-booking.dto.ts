import { IsString, IsOptional, IsDateString, IsNumber } from "class-validator";

export class UpdateBookingDto {

    @IsString()
    @IsOptional()
    userId?: string;

    @IsNumber()
    @IsOptional()
    amount?: number;

    @IsDateString()
    @IsOptional()
    startTime?: string;

    @IsDateString()
    @IsOptional()
    endTime?: string;

    @IsString()
    @IsOptional()
    boardgameId?: string;

    @IsString()
    @IsOptional()
    room?: string;

    @IsString()
    @IsOptional()
    table?: string;

    @IsString()
    @IsOptional()
    status?: string;

    @IsString()
    @IsOptional()
    stripePaymentIntentId?: string;
}
