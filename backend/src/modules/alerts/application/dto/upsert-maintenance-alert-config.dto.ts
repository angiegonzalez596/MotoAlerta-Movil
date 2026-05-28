import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertChannel, MaintenanceType } from '@prisma/client';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export class UpsertMaintenanceAlertConfigDto {
  @ApiProperty({ enum: MaintenanceType })
  @IsEnum(MaintenanceType)
  type!: MaintenanceType;

  @ApiPropertyOptional({ example: 7, description: 'Días antes del mantenimiento sugerido (por fecha)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(365)
  daysBefore?: number;

  @ApiPropertyOptional({ example: 200, description: 'Km antes del mantenimiento sugerido (por kilometraje)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(20000)
  kmBefore?: number;

  @ApiProperty({ enum: AlertChannel, isArray: true, example: ['INTERNAL', 'EMAIL'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(AlertChannel, { each: true })
  channels!: AlertChannel[];
}

