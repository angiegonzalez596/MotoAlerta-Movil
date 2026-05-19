import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, Matches } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'usuario@motoalerta.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Yesica Pérez' })
  @IsString()
  @Length(2, 120)
  fullName!: string;

  @ApiPropertyOptional({ example: '+57 300 123 4567' })
  @IsOptional()
  @IsString()
  @Length(5, 30)
  phone?: string;

  @ApiProperty({ example: 'MotoAlerta#2026' })
  @IsString()
  @Length(8, 72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
  password!: string;
}

