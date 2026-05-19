import { ApiProperty } from '@nestjs/swagger';
import { Alert, AlertChannel, AlertType } from '@prisma/client';

export class AlertResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: AlertType })
  type!: AlertType;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  message!: string;

  @ApiProperty({ enum: AlertChannel, isArray: true })
  channels!: AlertChannel[];

  @ApiProperty({ required: false, nullable: true })
  motorcycleId!: string | null;

  @ApiProperty({ required: false, nullable: true })
  documentId!: string | null;

  @ApiProperty({ required: false, nullable: true })
  maintenanceId!: string | null;

  @ApiProperty({ required: false, nullable: true })
  scheduledFor!: Date | null;

  @ApiProperty({ required: false, nullable: true })
  readAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  static from(a: Alert): AlertResponseDto {
    return {
      id: a.id,
      type: a.type,
      title: a.title,
      message: a.message,
      channels: a.channels,
      motorcycleId: a.motorcycleId ?? null,
      documentId: a.documentId ?? null,
      maintenanceId: a.maintenanceId ?? null,
      scheduledFor: a.scheduledFor ?? null,
      readAt: a.readAt ?? null,
      createdAt: a.createdAt
    };
  }
}

