import { IsOptional, IsString, IsArray, IsNumber, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class SearchTableDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  @IsString({ each: true })
  sort?: string[];

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page_size?: number = 10;
}
