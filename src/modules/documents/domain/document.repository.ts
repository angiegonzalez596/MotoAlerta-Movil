import { Document, DocumentStatus, DocumentType } from '@prisma/client';

export type DocumentUpsertInput = {
  motorcycleId: string;
  type: DocumentType;
  issueDate: Date;
  expiryDate: Date;
  status?: DocumentStatus;
  fileUrl?: string | null;
};

export type DocumentUpdateInput = Partial<Omit<DocumentUpsertInput, 'motorcycleId' | 'type'>> & {
  status?: DocumentStatus;
};

export const DOCUMENTS_REPOSITORY = Symbol('DOCUMENTS_REPOSITORY');

export interface DocumentsRepository {
  findById(id: string): Promise<Document | null>;
  listByMotorcycleId(motorcycleId: string): Promise<Document[]>;
  upsertByMotorcycleAndType(input: DocumentUpsertInput): Promise<Document>;
  update(id: string, input: DocumentUpdateInput): Promise<Document>;
  delete(id: string): Promise<void>;
}

