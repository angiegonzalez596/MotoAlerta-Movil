import { ApiProperty } from '@nestjs/swagger';
import { Maintenance, MaintenanceType } from '@prisma/client';

export class MaintenanceResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  motorcycleId!: string;

  @ApiProperty({ enum: MaintenanceType })
  type!: MaintenanceType;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  mileageKm!: number;

  @ApiProperty()
  description!: string;

  @ApiProperty({ required: false, nullable: true })
  nextSuggestedDate!: Date | null;

  @ApiProperty({ required: false, nullable: true })
  nextSuggestedMileageKm!: number | null;

  @ApiProperty({ required: false, nullable: true })
  costCop!: string | null;

  static from(m: Maintenance): MaintenanceResponseDto {
    return {
      id: m.id,
      motorcycleId: m.motorcycleId,
      type: m.type,
      date: m.date,
      mileageKm: m.mileageKm,
      description: m.description,
      nextSuggestedDate: m.nextSuggestedDate ?? null,
      nextSuggestedMileageKm: m.nextSuggestedMileageKm ?? null,
      costCop: m.costCop ? String(m.costCop) : null
    };
  }
}

