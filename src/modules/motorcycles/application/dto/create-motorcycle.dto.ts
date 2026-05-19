import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsString, Length, Max, Min } from 'class-validator';

export class CreateMotorcycleDto {
  @ApiProperty({ example: 'ABC123' })
  @IsString()
  @Length(5, 10)
  plate!: string;

  @ApiProperty({ example: 'Yamaha' })
  @IsString()
  @Length(2, 40)
  brand!: string;

  @ApiProperty({ example: 'FZ 2.0' })
  @IsString()
  @Length(1, 60)
  model!: string;

  @ApiProperty({ example: 150 })
  @Type(() => Number)
  @IsInt()
  @Min(50)
  @Max(2000)
  displacementCcm!: number;

  @ApiProperty({ example: 2021 })
  @Type(() => Number)
  @IsInt()
  @Min(1970)
  @Max(2100)
  year!: number;

  @ApiProperty({ example: 12500 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mileageKm!: number;

  @ApiProperty({ example: '2021-05-10' })
  @IsDateString()
  registrationAt!: string;
}

