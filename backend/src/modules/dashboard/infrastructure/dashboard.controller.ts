import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { AlertResponseDto } from '../../alerts/application/dto/alert-response.dto';
import { DocumentResponseDto } from '../../documents/application/dto/document-response.dto';
import { MaintenanceResponseDto } from '../../maintenances/application/dto/maintenance-response.dto';
import { MotorcycleResponseDto } from '../../motorcycles/application/dto/motorcycle-response.dto';
import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { MotorcycleDashboardDto } from '../application/dto/motorcycle-dashboard.dto';
import { DashboardService } from '../application/dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @ApiOkResponse({ type: MotorcycleDashboardDto })
  @Get('motorcycles/:motorcycleId')
  async getMotorcycleDashboard(
    @CurrentUser() user: JwtUser,
    @Param('motorcycleId') motorcycleId: string
  ): Promise<MotorcycleDashboardDto> {
    const result = await this.dashboardService.getMotorcycleDashboard(motorcycleId, user);
    return {
      motorcycle: MotorcycleResponseDto.from(result.motorcycle),
      upcomingDocuments: result.documents.map(DocumentResponseDto.from),
      activeAlerts: result.alerts.map(AlertResponseDto.from),
      maintenanceHistory: result.maintenances.map(MaintenanceResponseDto.from)
    };
  }
}
