import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { AuthResponseDto } from '../application/dto/auth-response.dto';
import { FirebaseLoginDto } from '../application/dto/firebase-login.dto';
import { AuthService } from '../application/auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOkResponse({ type: AuthResponseDto })
  @Post('firebase')
  loginFirebase(@Body() dto: FirebaseLoginDto): Promise<AuthResponseDto> {
    return this.authService.loginWithFirebase(dto.idToken);
  }
}
