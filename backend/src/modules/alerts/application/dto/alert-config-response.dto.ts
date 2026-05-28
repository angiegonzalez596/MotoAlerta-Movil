import { ApiProperty } from '@nestjs/swagger';
import { AlertChannel, DocumentType, MaintenanceType } from '@prisma/client';

export class DocumentAlertConfigDto {
  @ApiProperty({ enum: DocumentType })
  type!: DocumentType;

  @ApiProperty()
  daysBefore!: number;

  @ApiProperty({ enum: AlertChannel, isArray: true })
  channels!: AlertChannel[];
}

export class MaintenanceAlertConfigDto {
  @ApiProperty({ enum: MaintenanceType })
  type!: MaintenanceType;

  @ApiProperty({ required: false, nullable: true })
  daysBefore!: number | null;

  @ApiProperty({ required: false, nullable: true })
  kmBefore!: number | null;

  @ApiProperty({ enum: AlertChannel, isArray: true })
  channels!: AlertChannel[];
}

export class AlertConfigResponseDto {
  @ApiProperty({ type: [DocumentAlertConfigDto] })
  documents!: DocumentAlertConfigDto[];

  @ApiProperty({ type: [MaintenanceAlertConfigDto] })
  maintenances!: MaintenanceAlertConfigDto[];
}

