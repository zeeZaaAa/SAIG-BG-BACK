import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateBoardGameDto {
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    name?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    category?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    mechanic?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    is_available?: boolean;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    amount?: number;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    price?: number;
}
