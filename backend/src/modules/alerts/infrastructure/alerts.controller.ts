import { Body, Controller, Get, HttpCode, Param, Patch, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { AlertConfigResponseDto } from '../application/dto/alert-config-response.dto';
import { AlertResponseDto } from '../application/dto/alert-response.dto';
import { UpsertDocumentAlertConfigDto } from '../application/dto/upsert-document-alert-config.dto';
import { UpsertMaintenanceAlertConfigDto } from '../application/dto/upsert-maintenance-alert-config.dto';
import { AlertsService } from '../application/alerts.service';

@ApiTags('alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @ApiOkResponse({ type: [AlertResponseDto] })
  @Get()
  async list(
    @CurrentUser() user: JwtUser,
    @Query('unreadOnly') unreadOnly?: string
  ): Promise<AlertResponseDto[]> {
    const items = await this.alertsService.listForUser(user, {
      unreadOnly: unreadOnly === 'true'
    });
    return items.map(AlertResponseDto.from);
  }

  @ApiOkResponse({ type: AlertResponseDto })
  @Patch(':id/read')
  async markRead(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string
  ): Promise<AlertResponseDto> {
    const updated = await this.alertsService.markReadForUserOrThrow(id, user);
    return AlertResponseDto.from(updated);
  }

  @ApiOkResponse({ type: AlertConfigResponseDto })
  @Get('config')
  async getConfig(@CurrentUser() user: JwtUser): Promise<AlertConfigResponseDto> {
    return this.alertsService.getConfigForUser(user);
  }

  @Put('config/documents')
  @HttpCode(204)
  async upsertDocumentConfig(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpsertDocumentAlertConfigDto
  ): Promise<void> {
    await this.alertsService.upsertDocumentConfigForUser(user, {
      type: dto.type,
      daysBefore: dto.daysBefore,
      channels: dto.channels
    });
  }

  @Put('config/maintenances')
  @HttpCode(204)
  async upsertMaintenanceConfig(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpsertMaintenanceAlertConfigDto
  ): Promise<void> {
    await this.alertsService.upsertMaintenanceConfigForUser(user, {
      type: dto.type,
      daysBefore: dto.daysBefore,
      kmBefore: dto.kmBefore,
      channels: dto.channels
    });
  }
}
