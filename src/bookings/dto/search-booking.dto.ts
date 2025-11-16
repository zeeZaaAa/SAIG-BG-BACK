import { IsOptional, IsString, IsArray, IsDateString, IsNumber, Min } from 'class-validator';

export class SearchBookingDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sort?: string; 

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number; 

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number; 
}
