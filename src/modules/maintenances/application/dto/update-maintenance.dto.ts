import { ApiPropertyOptional } from '@nestjs/swagger';
import { MaintenanceType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min
} from 'class-validator';

export class UpdateMaintenanceDto {
  @ApiPropertyOptional({ enum: MaintenanceType })
  @IsOptional()
  @IsEnum(MaintenanceType)
  type?: MaintenanceType;

  @ApiPropertyOptional({ example: '2026-05-18' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ example: 15000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mileageKm?: number;

  @ApiPropertyOptional({ example: 'Cambio de aceite y filtro' })
  @IsOptional()
  @IsString()
  @Length(2, 600)
  description?: string;

  @ApiPropertyOptional({ example: '2026-07-18' })
  @IsOptional()
  @IsDateString()
  nextSuggestedDate?: string;

  @ApiPropertyOptional({ example: 17000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  nextSuggestedMileageKm?: number;

  @ApiPropertyOptional({ example: 120000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  costCop?: number;
}

