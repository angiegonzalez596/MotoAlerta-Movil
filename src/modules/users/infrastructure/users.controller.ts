import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { Roles } from '../../../shared/auth/roles.decorator';
import { RolesGuard } from '../../../shared/auth/roles.guard';
import { AdminUpdateUserDto } from '../application/dto/admin-update-user.dto';
import { UpdateMeDto } from '../application/dto/update-me.dto';
import { UserResponseDto } from '../application/dto/user-response.dto';
import { UsersService } from '../application/users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOkResponse({ type: UserResponseDto })
  @Get('me')
  async me(@CurrentUser() user: JwtUser): Promise<UserResponseDto> {
    const found = await this.usersService.getByIdOrThrow(user.sub);
    return UserResponseDto.from(found);
  }

  @ApiOkResponse({ type: UserResponseDto })
  @Patch('me')
  async updateMe(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpdateMeDto
  ): Promise<UserResponseDto> {
    const updated = await this.usersService.update(user.sub, {
      fullName: dto.fullName,
      phone: dto.phone ?? null
    });
    return UserResponseDto.from(updated);
  }

  @Roles('ADMIN')
  @ApiOkResponse({ type: UserResponseDto })
  @Get(':id')
  async getById(@Param('id') id: string): Promise<UserResponseDto> {
    const found = await this.usersService.getByIdOrThrow(id);
    return UserResponseDto.from(found);
  }

  @Roles('ADMIN')
  @ApiOkResponse({ type: UserResponseDto })
  @Patch(':id')
  async adminUpdate(
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserDto
  ): Promise<UserResponseDto> {
    const updated = await this.usersService.update(id, {
      fullName: dto.fullName,
      phone: dto.phone ?? null,
      role: dto.role,
      isActive: dto.isActive
    });
    return UserResponseDto.from(updated);
  }
}

