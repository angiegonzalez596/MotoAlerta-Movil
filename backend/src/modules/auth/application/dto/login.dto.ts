import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'usuario@motoalerta.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'MotoAlerta#2026' })
  @IsString()
  @Length(8, 72)
  password!: string;
}

