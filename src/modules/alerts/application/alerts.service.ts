import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Alert,
  AlertChannel,
  AlertType,
  DocumentType,
  MaintenanceType
} from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

import { JwtUser } from '../../../shared/auth/current-user.decorator';
import { EmailService } from '../../../shared/email/email.service';
import { PrismaService } from '../../../shared/prisma/prisma.service';

@Injectable()
export class AlertsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService
  ) {}

  listForUser(user: JwtUser, input?: { unreadOnly?: boolean }): Promise<Alert[]> {
    return this.prisma.alert.findMany({
      where: {
        userId: user.sub,
        readAt: input?.unreadOnly ? null : undefined
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async markReadForUserOrThrow(id: string, user: JwtUser): Promise<Alert> {
    const found = await this.prisma.alert.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Alerta no encontrada');
    if (found.userId !== user.sub && user.role !== 'ADMIN') throw new ForbiddenException();

    if (found.readAt) return found;

    return this.prisma.alert.update({
      where: { id },
      data: { readAt: new Date() }
    });
  }

  async getConfigForUser(user: JwtUser): Promise<{
    documents: { type: DocumentType; daysBefore: number; channels: AlertChannel[] }[];
    maintenances: {
      type: MaintenanceType;
      daysBefore: number | null;
      kmBefore: number | null;
      channels: AlertChannel[];
    }[];
  }> {
    const [docConfigs, maintConfigs] = await Promise.all([
      this.prisma.userDocumentAlertConfig.findMany({ where: { userId: user.sub } }),
      this.prisma.userMaintenanceAlertConfig.findMany({ where: { userId: user.sub } })
    ]);

    const documents = Object.values(DocumentType).map((type) => {
      const found = docConfigs.find((c) => c.type === type);
      return {
        type,
        daysBefore: found?.daysBefore ?? 15,
        channels: this.ensureInternal(found?.channels ?? [AlertChannel.INTERNAL, AlertChannel.EMAIL])
      };
    });

    const maintenances = Object.values(MaintenanceType).map((type) => {
      const found = maintConfigs.find((c) => c.type === type);
      return {
        type,
        daysBefore: found?.daysBefore ?? 7,
        kmBefore: found?.kmBefore ?? 200,
        channels: this.ensureInternal(found?.channels ?? [AlertChannel.INTERNAL, AlertChannel.EMAIL])
      };
    });

    return { documents, maintenances };
  }

  async upsertDocumentConfigForUser(user: JwtUser, input: {
    type: DocumentType;
    daysBefore: number;
    channels: AlertChannel[];
  }): Promise<void> {
    await this.prisma.userDocumentAlertConfig.upsert({
      where: { userId_type: { userId: user.sub, type: input.type } },
      update: {
        daysBefore: input.daysBefore,
        channels: this.ensureInternal(input.channels)
      },
      create: {
        userId: user.sub,
        type: input.type,
        daysBefore: input.daysBefore,
        channels: this.ensureInternal(input.channels)
      }
    });
  }

  async upsertMaintenanceConfigForUser(user: JwtUser, input: {
    type: MaintenanceType;
    daysBefore?: number;
    kmBefore?: number;
    channels: AlertChannel[];
  }): Promise<void> {
    await this.prisma.userMaintenanceAlertConfig.upsert({
      where: { userId_type: { userId: user.sub, type: input.type } },
      update: {
        daysBefore: input.daysBefore ?? null,
        kmBefore: input.kmBefore ?? null,
        channels: this.ensureInternal(input.channels)
      },
      create: {
        userId: user.sub,
        type: input.type,
        daysBefore: input.daysBefore ?? null,
        kmBefore: input.kmBefore ?? null,
        channels: this.ensureInternal(input.channels)
      }
    });
  }

  async generateDailyAlerts(now: Date = new Date()): Promise<{ created: number }> {
    const today = this.startOfDay(now);
    const until = this.addDays(today, 120);
    const [docConfigs, maintConfigs] = await Promise.all([
      this.prisma.userDocumentAlertConfig.findMany(),
      this.prisma.userMaintenanceAlertConfig.findMany()
    ]);

    const documents = await this.prisma.document.findMany({
      where: { expiryDate: { gte: today, lte: until } },
      include: {
        motorcycle: {
          select: { id: true, plate: true, userId: true, user: { select: { email: true } } }
        }
      }
    });

    const maintenances = await this.prisma.maintenance.findMany({
      where: {
        OR: [
          { nextSuggestedDate: { gte: today, lte: until } },
          { nextSuggestedMileageKm: { not: null } }
        ]
      },
      include: {
        motorcycle: {
          select: {
            id: true,
            plate: true,
            mileageKm: true,
            userId: true,
            user: { select: { email: true } }
          }
        }
      }
    });

    let created = 0;

    for (const d of documents) {
      const cfg =
        docConfigs.find((c) => c.userId === d.motorcycle.userId && c.type === d.type) ??
        ({ daysBefore: 15, channels: [AlertChannel.INTERNAL, AlertChannel.EMAIL] } as const);
      const triggerDay = this.startOfDay(this.addDays(d.expiryDate, -cfg.daysBefore));
      if (triggerDay.getTime() !== today.getTime()) continue;

      const title = `${d.type} por vencer`;
      const message = `El documento ${d.type} de la moto ${d.motorcycle.plate} vence el ${this.formatDate(d.expiryDate)}.`;
      const channels = this.ensureInternal(cfg.channels as AlertChannel[]);

      const inserted = await this.tryCreateAlert({
        userId: d.motorcycle.userId,
        motorcycleId: d.motorcycle.id,
        documentId: d.id,
        maintenanceId: null,
        type: AlertType.DOCUMENT_EXPIRY,
        title,
        message,
        channels,
        scheduledFor: today
      });
      if (inserted) {
        created += 1;
        await this.tryEmail(d.motorcycle.user.email, title, message, inserted);
      }
    }

    for (const m of maintenances) {
      const cfg =
        maintConfigs.find((c) => c.userId === m.motorcycle.userId && c.type === m.type) ??
        ({ daysBefore: 7, kmBefore: 200, channels: [AlertChannel.INTERNAL, AlertChannel.EMAIL] } as const);

      const channels = this.ensureInternal(cfg.channels as AlertChannel[]);
      const title = `Mantenimiento: ${m.type}`;

      let shouldSend = false;
      let message = '';

      if (m.nextSuggestedDate && (cfg.daysBefore ?? 7) != null) {
        const triggerDay = this.startOfDay(this.addDays(m.nextSuggestedDate, -(cfg.daysBefore ?? 7)));
        if (triggerDay.getTime() === today.getTime()) {
          shouldSend = true;
          message = `La moto ${m.motorcycle.plate} tiene un mantenimiento (${m.type}) sugerido para el ${this.formatDate(m.nextSuggestedDate)}.`;
        }
      }

      if (!shouldSend && m.nextSuggestedMileageKm != null) {
        const kmBefore = cfg.kmBefore ?? 200;
        const threshold = m.nextSuggestedMileageKm - kmBefore;
        if (m.motorcycle.mileageKm >= threshold) {
          shouldSend = true;
          message = `La moto ${m.motorcycle.plate} está próxima al mantenimiento (${m.type}). Objetivo: ${m.nextSuggestedMileageKm} km. Actual: ${m.motorcycle.mileageKm} km.`;
        }
      }

      if (!shouldSend) continue;

      const inserted = await this.tryCreateAlert({
        userId: m.motorcycle.userId,
        motorcycleId: m.motorcycle.id,
        documentId: null,
        maintenanceId: m.id,
        type: AlertType.MAINTENANCE_DUE,
        title,
        message,
        channels,
        scheduledFor: today
      });
      if (inserted) {
        created += 1;
        await this.tryEmail(m.motorcycle.user.email, title, message, inserted);
      }
    }

    return { created };
  }

  private async tryCreateAlert(data: {
    userId: string;
    motorcycleId: string | null;
    documentId: string | null;
    maintenanceId: string | null;
    type: AlertType;
    title: string;
    message: string;
    channels: AlertChannel[];
    scheduledFor: Date;
  }): Promise<Alert | null> {
    try {
      return await this.prisma.alert.create({
        data: {
          user: { connect: { id: data.userId } },
          motorcycle: data.motorcycleId ? { connect: { id: data.motorcycleId } } : undefined,
          document: data.documentId ? { connect: { id: data.documentId } } : undefined,
          maintenance: data.maintenanceId ? { connect: { id: data.maintenanceId } } : undefined,
          type: data.type,
          title: data.title,
          message: data.message,
          channels: data.channels,
          scheduledFor: data.scheduledFor
        }
      });
    } catch (e: unknown) {
      if (e instanceof PrismaClientKnownRequestError && e.code === 'P2002') return null;
      throw e;
    }
  }

  private async tryEmail(to: string, subject: string, text: string, alert: Alert): Promise<void> {
    if (!alert.channels.includes(AlertChannel.EMAIL)) return;

    await this.emailService.send({ to, subject: `MotoAlerta - ${subject}`, text });

    await this.prisma.alert.update({
      where: { id: alert.id },
      data: { emailedAt: new Date() }
    });
  }

  private ensureInternal(channels: AlertChannel[]): AlertChannel[] {
    const unique = Array.from(new Set(channels));
    return unique.includes(AlertChannel.INTERNAL) ? unique : [AlertChannel.INTERNAL, ...unique];
  }

  private startOfDay(d: Date): Date {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }

  private addDays(d: Date, days: number): Date {
    const copy = new Date(d);
    copy.setUTCDate(copy.getUTCDate() + days);
    return copy;
  }

  private formatDate(d: Date): string {
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
