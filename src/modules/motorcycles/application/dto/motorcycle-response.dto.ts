import { ApiProperty } from '@nestjs/swagger';
import { Motorcycle } from '@prisma/client';

export class MotorcycleResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  plate!: string;

  @ApiProperty()
  brand!: string;

  @ApiProperty()
  model!: string;

  @ApiProperty()
  displacementCcm!: number;

  @ApiProperty()
  year!: number;

  @ApiProperty()
  mileageKm!: number;

  @ApiProperty()
  registrationAt!: Date;

  @ApiProperty()
  createdAt!: Date;

  static from(m: Motorcycle): MotorcycleResponseDto {
    return {
      id: m.id,
      plate: m.plate,
      brand: m.brand,
      model: m.model,
      displacementCcm: m.displacementCcm,
      year: m.year,
      mileageKm: m.mileageKm,
      registrationAt: m.registrationAt,
      createdAt: m.createdAt
    };
  }
}

