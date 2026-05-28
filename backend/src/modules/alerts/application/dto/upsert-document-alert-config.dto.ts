import { ApiProperty } from '@nestjs/swagger';
import { AlertChannel, DocumentType } from '@prisma/client';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsEnum, IsInt, Max, Min } from 'class-validator';

export class UpsertDocumentAlertConfigDto {
  @ApiProperty({ enum: DocumentType })
  @IsEnum(DocumentType)
  type!: DocumentType;

  @ApiProperty({ example: 15 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(365)
  daysBefore!: number;

  @ApiProperty({ enum: AlertChannel, isArray: true, example: ['INTERNAL', 'EMAIL'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(AlertChannel, { each: true })
  channels!: AlertChannel[];
}

