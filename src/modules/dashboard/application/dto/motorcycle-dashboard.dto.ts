import { ApiProperty } from '@nestjs/swagger';

import { AlertResponseDto } from '../../../alerts/application/dto/alert-response.dto';
import { DocumentResponseDto } from '../../../documents/application/dto/document-response.dto';
import { MaintenanceResponseDto } from '../../../maintenances/application/dto/maintenance-response.dto';
import { MotorcycleResponseDto } from '../../../motorcycles/application/dto/motorcycle-response.dto';

export class MotorcycleDashboardDto {
  @ApiProperty({ type: MotorcycleResponseDto })
  motorcycle!: MotorcycleResponseDto;

  @ApiProperty({ type: [DocumentResponseDto] })
  upcomingDocuments!: DocumentResponseDto[];

  @ApiProperty({ type: [AlertResponseDto] })
  activeAlerts!: AlertResponseDto[];

  @ApiProperty({ type: [MaintenanceResponseDto] })
  maintenanceHistory!: MaintenanceResponseDto[];
}

