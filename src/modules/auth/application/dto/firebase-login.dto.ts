import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class FirebaseLoginDto {
  @ApiProperty({ description: 'Firebase ID token (getIdToken())' })
  @IsString()
  @Length(20, 5000)
  idToken!: string;
}

