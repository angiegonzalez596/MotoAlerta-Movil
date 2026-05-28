import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Document, DocumentType } from '@prisma/client';

import { JwtUser } from '../../../shared/auth/current-user.decorator';
import { MotorcyclesRepository, MOTORCYCLES_REPOSITORY } from '../../motorcycles/domain/motorcycle.repository';
import {
  DOCUMENTS_REPOSITORY,
  DocumentsRepository,
  DocumentUpdateInput,
  DocumentUpsertInput
} from '../domain/document.repository';

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(DOCUMENTS_REPOSITORY)
    private readonly documentsRepository: DocumentsRepository,
    @Inject(MOTORCYCLES_REPOSITORY)
    private readonly motorcyclesRepository: MotorcyclesRepository
  ) {}

  async listForMotorcycleOrThrow(motorcycleId: string, user: JwtUser): Promise<Document[]> {
    await this.assertMotorcycleAccess(motorcycleId, user);
    return this.documentsRepository.listByMotorcycleId(motorcycleId);
  }

  async getByIdForUserOrThrow(id: string, user: JwtUser): Promise<Document> {
    const found = await this.documentsRepository.findById(id);
    if (!found) throw new NotFoundException('Documento no encontrado');
    await this.assertMotorcycleAccess(found.motorcycleId, user);
    return found;
  }

  async upsertForMotorcycleOrThrow(
    motorcycleId: string,
    type: DocumentType,
    user: JwtUser,
    input: Omit<DocumentUpsertInput, 'motorcycleId' | 'type'>
  ): Promise<Document> {
    await this.assertMotorcycleAccess(motorcycleId, user);
    return this.documentsRepository.upsertByMotorcycleAndType({
      motorcycleId,
      type,
      ...input
    });
  }

  async updateForUserOrThrow(
    id: string,
    user: JwtUser,
    input: DocumentUpdateInput
  ): Promise<Document> {
    const found = await this.getByIdForUserOrThrow(id, user);
    return this.documentsRepository.update(found.id, input);
  }

  async deleteForUserOrThrow(id: string, user: JwtUser): Promise<void> {
    const found = await this.getByIdForUserOrThrow(id, user);
    await this.documentsRepository.delete(found.id);
  }

  private async assertMotorcycleAccess(motorcycleId: string, user: JwtUser): Promise<void> {
    const motorcycle = await this.motorcyclesRepository.findById(motorcycleId);
    if (!motorcycle) throw new NotFoundException('Motocicleta no encontrada');
    if (user.role !== 'ADMIN' && motorcycle.userId !== user.sub) throw new ForbiddenException();
  }
}

