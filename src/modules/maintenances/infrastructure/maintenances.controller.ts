import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { CreateMaintenanceDto } from '../application/dto/create-maintenance.dto';
import { MaintenanceResponseDto } from '../application/dto/maintenance-response.dto';
import { UpdateMaintenanceDto } from '../application/dto/update-maintenance.dto';
import { MaintenancesService } from '../application/maintenances.service';

@ApiTags('maintenances')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class MaintenancesController {
  constructor(private readonly maintenancesService: MaintenancesService) {}

  @ApiOkResponse({ type: [MaintenanceResponseDto] })
  @Get('motorcycles/:motorcycleId/maintenances')
  async listForMotorcycle(
    @CurrentUser() user: JwtUser,
    @Param('motorcycleId') motorcycleId: string
  ): Promise<MaintenanceResponseDto[]> {
    const items = await this.maintenancesService.listForMotorcycleOrThrow(motorcycleId, user);
    return items.map(MaintenanceResponseDto.from);
  }

  @ApiOkResponse({ type: MaintenanceResponseDto })
  @Post('motorcycles/:motorcycleId/maintenances')
  async create(
    @CurrentUser() user: JwtUser,
    @Param('motorcycleId') motorcycleId: string,
    @Body() dto: CreateMaintenanceDto
  ): Promise<MaintenanceResponseDto> {
    const created = await this.maintenancesService.createForMotorcycleOrThrow(motorcycleId, user, {
      type: dto.type,
      date: new Date(dto.date),
      mileageKm: dto.mileageKm,
      description: dto.description.trim(),
      nextSuggestedDate: dto.nextSuggestedDate ? new Date(dto.nextSuggestedDate) : null,
      nextSuggestedMileageKm: dto.nextSuggestedMileageKm ?? null,
      costCop: dto.costCop != null ? dto.costCop.toFixed(2) : null
    });
    return MaintenanceResponseDto.from(created);
  }

  @ApiOkResponse({ type: MaintenanceResponseDto })
  @Get('maintenances/:id')
  async getById(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string
  ): Promise<MaintenanceResponseDto> {
    const found = await this.maintenancesService.getByIdForUserOrThrow(id, user);
    return MaintenanceResponseDto.from(found);
  }

  @ApiOkResponse({ type: MaintenanceResponseDto })
  @Patch('maintenances/:id')
  async update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() dto: UpdateMaintenanceDto
  ): Promise<MaintenanceResponseDto> {
    const updated = await this.maintenancesService.updateForUserOrThrow(id, user, {
      type: dto.type,
      date: dto.date ? new Date(dto.date) : undefined,
      mileageKm: dto.mileageKm,
      description: dto.description?.trim(),
      nextSuggestedDate: dto.nextSuggestedDate ? new Date(dto.nextSuggestedDate) : undefined,
      nextSuggestedMileageKm: dto.nextSuggestedMileageKm,
      costCop: dto.costCop != null ? dto.costCop.toFixed(2) : undefined
    });
    return MaintenanceResponseDto.from(updated);
  }

  @HttpCode(204)
  @Delete('maintenances/:id')
  async remove(@CurrentUser() user: JwtUser, @Param('id') id: string): Promise<void> {
    await this.maintenancesService.deleteForUserOrThrow(id, user);
  }
}

