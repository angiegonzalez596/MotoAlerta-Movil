import { ApiProperty } from '@nestjs/swagger';
import { Document, DocumentStatus, DocumentType } from '@prisma/client';

export class DocumentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  motorcycleId!: string;

  @ApiProperty({ enum: DocumentType })
  type!: DocumentType;

  @ApiProperty()
  issueDate!: Date;

  @ApiProperty()
  expiryDate!: Date;

  @ApiProperty({ enum: DocumentStatus })
  status!: DocumentStatus;

  @ApiProperty({ required: false, nullable: true })
  fileUrl!: string | null;

  static from(d: Document): DocumentResponseDto {
    return {
      id: d.id,
      motorcycleId: d.motorcycleId,
      type: d.type,
      issueDate: d.issueDate,
      expiryDate: d.expiryDate,
      status: d.status,
      fileUrl: d.fileUrl ?? null
    };
  }
}

