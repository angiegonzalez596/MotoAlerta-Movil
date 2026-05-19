import { Injectable } from '@nestjs/common';
import { Document } from '@prisma/client';

import { PrismaService } from '../../../shared/prisma/prisma.service';
import { DocumentsRepository, DocumentUpdateInput, DocumentUpsertInput } from '../domain/document.repository';

@Injectable()
export class PrismaDocumentsRepository implements DocumentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<Document | null> {
    return this.prisma.document.findUnique({ where: { id } });
  }

  listByMotorcycleId(motorcycleId: string): Promise<Document[]> {
    return this.prisma.document.findMany({
      where: { motorcycleId },
      orderBy: { expiryDate: 'asc' }
    });
  }

  upsertByMotorcycleAndType(input: DocumentUpsertInput): Promise<Document> {
    return this.prisma.document.upsert({
      where: { motorcycleId_type: { motorcycleId: input.motorcycleId, type: input.type } },
      create: {
        motorcycleId: input.motorcycleId,
        type: input.type,
        issueDate: input.issueDate,
        expiryDate: input.expiryDate,
        status: input.status ?? 'ACTIVE',
        fileUrl: input.fileUrl ?? null
      },
      update: {
        issueDate: input.issueDate,
        expiryDate: input.expiryDate,
        status: input.status ?? 'ACTIVE',
        fileUrl: input.fileUrl ?? null
      }
    });
  }

  update(id: string, input: DocumentUpdateInput): Promise<Document> {
    return this.prisma.document.update({
      where: { id },
      data: {
        issueDate: input.issueDate,
        expiryDate: input.expiryDate,
        status: input.status,
        fileUrl: input.fileUrl ?? undefined
      }
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.document.delete({ where: { id } });
  }
}

