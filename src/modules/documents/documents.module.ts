import { Module } from '@nestjs/common';

import { MotorcyclesModule } from '../motorcycles/motorcycles.module';
import { DocumentsService } from './application/documents.service';
import { DOCUMENTS_REPOSITORY } from './domain/document.repository';
import { DocumentsController } from './infrastructure/documents.controller';
import { PrismaDocumentsRepository } from './infrastructure/prisma-documents.repository';

@Module({
  imports: [MotorcyclesModule],
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    { provide: DOCUMENTS_REPOSITORY, useClass: PrismaDocumentsRepository }
  ],
  exports: [DOCUMENTS_REPOSITORY, DocumentsService]
})
export class DocumentsModule {}

