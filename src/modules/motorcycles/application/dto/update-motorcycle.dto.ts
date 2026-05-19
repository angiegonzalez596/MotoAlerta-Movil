import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class UpdateMotorcycleDto {
  @ApiPropertyOptional({ example: 'Yamaha' })
  @IsOptional()
  @IsString()
  @Length(2, 40)
  brand?: string;

  @ApiPropertyOptional({ example: 'FZ 2.0' })
  @IsOptional()
  @IsString()
  @Length(1, 60)
  model?: string;

  @ApiPropertyOptional({ example: 150 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(50)
  @Max(2000)
  displacementCcm?: number;

  @ApiPropertyOptional({ example: 2021 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1970)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ example: 13000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mileageKm?: number;

  @ApiPropertyOptional({ example: '2021-05-10' })
  @IsOptional()
  @IsDateString()
  registrationAt?: string;
}

