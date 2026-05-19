import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RequestPasswordResetDto {
  @ApiProperty({ example: 'usuario@motoalerta.com' })
  @IsEmail()
  email!: string;
}

