import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { CreateMotorcycleDto } from '../application/dto/create-motorcycle.dto';
import { MotorcycleResponseDto } from '../application/dto/motorcycle-response.dto';
import { UpdateMotorcycleDto } from '../application/dto/update-motorcycle.dto';
import { MotorcyclesService } from '../application/motorcycles.service';

@ApiTags('motorcycles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('motorcycles')
export class MotorcyclesController {
  constructor(private readonly motorcyclesService: MotorcyclesService) {}

  @ApiOkResponse({ type: [MotorcycleResponseDto] })
  @Get()
  async list(@CurrentUser() user: JwtUser): Promise<MotorcycleResponseDto[]> {
    const items = await this.motorcyclesService.listForUser(user);
    return items.map(MotorcycleResponseDto.from);
  }

  @ApiOkResponse({ type: MotorcycleResponseDto })
  @Post()
  async create(
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateMotorcycleDto
  ): Promise<MotorcycleResponseDto> {
    const created = await this.motorcyclesService.createForUser(user, {
      plate: dto.plate.trim().toUpperCase(),
      brand: dto.brand.trim(),
      model: dto.model.trim(),
      displacementCcm: dto.displacementCcm,
      year: dto.year,
      mileageKm: dto.mileageKm,
      registrationAt: new Date(dto.registrationAt)
    });
    return MotorcycleResponseDto.from(created);
  }

  @ApiOkResponse({ type: MotorcycleResponseDto })
  @Get(':id')
  async getById(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string
  ): Promise<MotorcycleResponseDto> {
    const found = await this.motorcyclesService.getByIdForUserOrThrow(id, user);
    return MotorcycleResponseDto.from(found);
  }

  @ApiOkResponse({ type: MotorcycleResponseDto })
  @Patch(':id')
  async update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() dto: UpdateMotorcycleDto
  ): Promise<MotorcycleResponseDto> {
    const updated = await this.motorcyclesService.updateForUserOrThrow(id, user, {
      brand: dto.brand?.trim(),
      model: dto.model?.trim(),
      displacementCcm: dto.displacementCcm,
      year: dto.year,
      mileageKm: dto.mileageKm,
      registrationAt: dto.registrationAt ? new Date(dto.registrationAt) : undefined
    });
    return MotorcycleResponseDto.from(updated);
  }

  @HttpCode(204)
  @Delete(':id')
  async remove(@CurrentUser() user: JwtUser, @Param('id') id: string): Promise<void> {
    await this.motorcyclesService.deleteForUserOrThrow(id, user);
  }
}
