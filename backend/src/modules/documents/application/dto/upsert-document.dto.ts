import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString, Length } from 'class-validator';

export class UpsertDocumentDto {
  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  issueDate!: string;

  @ApiProperty({ example: '2027-01-01' })
  @IsDateString()
  expiryDate!: string;

  @ApiPropertyOptional({ enum: DocumentStatus })
  @IsOptional()
  @IsEnum(DocumentStatus)
  status?: DocumentStatus;

  @ApiPropertyOptional({ example: 'https://cdn.miapp.com/docs/soat.pdf' })
  @IsOptional()
  @IsString()
  @Length(5, 500)
  fileUrl?: string;
}

