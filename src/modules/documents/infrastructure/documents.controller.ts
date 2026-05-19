import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseEnumPipe,
  Patch,
  Put,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';

import { CurrentUser, JwtUser } from '../../../shared/auth/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/auth/jwt-auth.guard';
import { DocumentResponseDto } from '../application/dto/document-response.dto';
import { UpdateDocumentDto } from '../application/dto/update-document.dto';
import { UpsertDocumentDto } from '../application/dto/upsert-document.dto';
import { DocumentsService } from '../application/documents.service';

@ApiTags('documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @ApiOkResponse({ type: [DocumentResponseDto] })
  @Get('motorcycles/:motorcycleId/documents')
  async listForMotorcycle(
    @CurrentUser() user: JwtUser,
    @Param('motorcycleId') motorcycleId: string
  ): Promise<DocumentResponseDto[]> {
    const items = await this.documentsService.listForMotorcycleOrThrow(motorcycleId, user);
    return items.map(DocumentResponseDto.from);
  }

  @ApiOkResponse({ type: DocumentResponseDto })
  @Put('motorcycles/:motorcycleId/documents/:type')
  async upsert(
    @CurrentUser() user: JwtUser,
    @Param('motorcycleId') motorcycleId: string,
    @Param('type', new ParseEnumPipe(DocumentType)) type: DocumentType,
    @Body() dto: UpsertDocumentDto
  ): Promise<DocumentResponseDto> {
    const updated = await this.documentsService.upsertForMotorcycleOrThrow(motorcycleId, type, user, {
      issueDate: new Date(dto.issueDate),
      expiryDate: new Date(dto.expiryDate),
      status: dto.status,
      fileUrl: dto.fileUrl ?? null
    });
    return DocumentResponseDto.from(updated);
  }

  @ApiOkResponse({ type: DocumentResponseDto })
  @Get('documents/:id')
  async getById(@CurrentUser() user: JwtUser, @Param('id') id: string): Promise<DocumentResponseDto> {
    const found = await this.documentsService.getByIdForUserOrThrow(id, user);
    return DocumentResponseDto.from(found);
  }

  @ApiOkResponse({ type: DocumentResponseDto })
  @Patch('documents/:id')
  async update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto
  ): Promise<DocumentResponseDto> {
    const updated = await this.documentsService.updateForUserOrThrow(id, user, {
      issueDate: dto.issueDate ? new Date(dto.issueDate) : undefined,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      status: dto.status,
      fileUrl: dto.fileUrl
    });
    return DocumentResponseDto.from(updated);
  }

  @HttpCode(204)
  @Delete('documents/:id')
  async remove(@CurrentUser() user: JwtUser, @Param('id') id: string): Promise<void> {
    await this.documentsService.deleteForUserOrThrow(id, user);
  }
}

