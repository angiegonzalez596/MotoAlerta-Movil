import { Injectable } from '@angular/core';
import { AlertaListItem, AlertasViewModel } from '../models/alertas.vm';
import { AlertCardVm, HomeViewModel } from '../models/home.vm';
import { DocumentAlert, DocumentType, Vehicle } from '../models/vehicle';

const ALERT_DAYS = [30, 15, 5] as const;

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  getAlertsForVehicle(vehicle: Vehicle): DocumentAlert[] {
    const alerts: DocumentAlert[] = [];

    if (vehicle.documents?.length) {
      for (const doc of vehicle.documents) {
        alerts.push(
          this.buildAlert(
            doc.type.toLowerCase() as DocumentType,
            this.documentLabel(doc.type),
            doc.expiryDate
          )
        );
      }
    }

    if (vehicle.maintenances?.length) {
      for (const item of vehicle.maintenances) {
        if (item.nextSuggestedDate) {
          alerts.push(
            this.buildAlert(
              'aceite',
              this.maintenanceLabel(item.type),
              item.nextSuggestedDate
            )
          );
        }
      }
    }

    return alerts.sort(
      (a, b) => a.diasRestantes - b.diasRestantes
    );
  }

  getDocumentAlertsForVehicle(vehicle: Vehicle): DocumentAlert[] {
    const alerts: DocumentAlert[] = [];

    if (vehicle.documents?.length) {
      for (const doc of vehicle.documents) {
        alerts.push(
          this.buildAlert(
            doc.type.toLowerCase() as DocumentType,
            this.documentLabel(doc.type),
            doc.expiryDate
          )
        );
      }
    }

    return alerts.sort((a, b) => a.diasRestantes - b.diasRestantes);
  }

  getMaintenanceAlertsForVehicle(vehicle: Vehicle): DocumentAlert[] {
    const alerts: DocumentAlert[] = [];

    if (vehicle.maintenances?.length) {
      for (const item of vehicle.maintenances) {
        if (item.nextSuggestedDate) {
          alerts.push(
            this.buildAlert(
              'aceite',
              this.maintenanceLabel(item.type),
              item.nextSuggestedDate
            )
          );
        }
      }
    }

    return alerts.sort((a, b) => a.diasRestantes - b.diasRestantes);
  }

  getUrgentAlerts(vehicles: Vehicle[]): DocumentAlert[] {
    return vehicles
      .flatMap((v) =>
        this.getAlertsForVehicle(v).filter((a) => a.nivel !== 'ok')
      )
      .sort((a, b) => a.diasRestantes - b.diasRestantes);
  }

  private buildAlert(
    tipo: DocumentType,
    etiqueta: string,
    fechaISO: string
  ): DocumentAlert {
    const hoy = this.startOfDay(new Date());
    const vencimiento = this.startOfDay(new Date(fechaISO));
    const diasRestantes = Math.ceil(
      (vencimiento.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)
    );

    let nivel: DocumentAlert['nivel'] = 'ok';
    let mensaje = `${etiqueta} al día (${diasRestantes} días restantes)`;

    if (diasRestantes < 0) {
      nivel = 'danger';
      mensaje = `${etiqueta} vencido hace ${Math.abs(diasRestantes)} día(s)`;
    } else if (diasRestantes <= 5) {
      nivel = 'danger';
      mensaje = `${etiqueta} vence en ${diasRestantes} día(s) — urgente`;
    } else if (diasRestantes <= 15) {
      nivel = 'warning';
      mensaje = `${etiqueta} vence en ${diasRestantes} día(s)`;
    } else if (diasRestantes <= 30) {
      nivel = 'warning';
      mensaje = `${etiqueta} vence en ${diasRestantes} día(s) — planifica renovación`;
    }

    return {
      tipo,
      etiqueta,
      fechaVencimiento: fechaISO,
      diasRestantes,
      nivel,
      mensaje
    };
  }

  getNotificationOffsets(diasRestantes: number): number[] {
    return ALERT_DAYS.filter((d) => d <= diasRestantes && diasRestantes > 0);
  }

  greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  formatDate(fechaISO: string): string {
    return new Date(fechaISO).toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  uiStatus(nivel: DocumentAlert['nivel']): 'green' | 'yellow' | 'red' {
    if (nivel === 'danger') return 'red';
    if (nivel === 'warning') return 'yellow';
    return 'green';
  }

  badgeLabel(alert: DocumentAlert): string {
    const days = alert.diasRestantes;
    if (days < 0) return 'Vencido';
    if (days === 0) return 'Hoy';
    if (days <= 30) return `${days} días`;

    return 'Vigente';
  }

  statusLabel(alert: DocumentAlert): string {
    const days = alert.diasRestantes;

    if (days < 0) return `Vencido hace ${Math.abs(days)} día(s)`;
    if (days === 0) return 'Vence hoy';
    if (days <= 30) return `Vence en ${days} día(s)`;

    return 'Vigente';
  }

  overallStatus(vehicles: Vehicle[]): {
    text: string;
    dotClass: string;
  } {
    const alerts = vehicles.flatMap((v) => this.getAlertsForVehicle(v));
    if (alerts.length === 0) {
      return { text: 'Sin documentos registrados', dotClass: '' };
    }
    const worst = Math.min(...alerts.map((a) => a.diasRestantes));
    if (worst < 0 || worst <= 5) {
      return { text: 'Acción urgente requerida', dotClass: 'red' };
    }
    if (worst <= 30) {
      return { text: 'Requiere atención pronto', dotClass: 'yellow' };
    }
    return { text: 'Todo al día', dotClass: '' };
  }

  getTimeline(vehicle: Vehicle): DocumentAlert[] {
    return this.getAlertsForVehicle(vehicle);
  }

  buildHomeViewModel(vehicles: Vehicle[], showLoading: boolean): HomeViewModel {
    const primary = vehicles[0];

    const documentAlerts = primary
      ? this.getDocumentAlertsForVehicle(primary)
      : [];

    const timeline = vehicles.flatMap((vehicle) => {
      const docs = this.getDocumentAlertsForVehicle(vehicle).map((a) => ({
        ...a,
        vehicle,
        category: 'document' as const,
        timelineColor: this.timelineColor(a.nivel)
      }));

      const maintenances = this.getMaintenanceAlertsForVehicle(vehicle).map((a) => ({
        ...a,
        vehicle,
        category: 'maintenance' as const,
        timelineColor: this.timelineColor(a.nivel)
      }));

      return [...docs, ...maintenances];
    }).sort((a, b) => a.diasRestantes - b.diasRestantes);

    return {
      loading: showLoading && vehicles.length === 0,
      vehicles,
      primary,
      primaryAlerts: documentAlerts.map((a) => this.toAlertCardVm(a)),
      timeline,
      overall: this.overallStatus(vehicles)
    };
  }

  buildAlertasViewModel(vehicles: Vehicle[], showLoading: boolean): AlertasViewModel {
    const documentItems: AlertaListItem[] = vehicles.flatMap((vehicle) =>
      this.getDocumentAlertsForVehicle(vehicle).map((alert) => ({
        vehicle,
        alert,
        emoji: this.alertEmoji(alert.nivel),
        dotBg: this.alertDotBg(alert.nivel),
        statusLabel: this.statusLabel(alert),
        formattedDate: alert.fechaVencimiento?.substring(0, 10),
        category: 'document' as const
      }))
    );

    const maintenanceItems: AlertaListItem[] = vehicles.flatMap((vehicle) =>
      this.getMaintenanceAlertsForVehicle(vehicle).map((alert) => ({
        vehicle,
        alert,
        emoji: this.alertEmoji(alert.nivel),
        dotBg: this.alertDotBg(alert.nivel),
        statusLabel: this.statusLabel(alert),
        formattedDate: alert.fechaVencimiento?.substring(0, 10),
        category: 'maintenance' as const
      }))
    );

    const items = [...documentItems, ...maintenanceItems].sort(
      (a, b) => a.alert.diasRestantes - b.alert.diasRestantes
    );

    return {
      loading: showLoading && vehicles.length === 0,
      items,
      documentItems: documentItems.sort(
        (a, b) => a.alert.diasRestantes - b.alert.diasRestantes
      ),
      maintenanceItems: maintenanceItems.sort(
        (a, b) => a.alert.diasRestantes - b.alert.diasRestantes
      )
    };
  }

  toAlertCardVm(alert: DocumentAlert): AlertCardVm {
    const status = this.uiStatus(alert.nivel);
    return {
      ...alert,
      badgeClass: status === 'green' ? '' : status,
      badgeLabel: this.badgeLabel(alert),
      statusLabel: this.statusLabel(alert),
      iconClass: this.cardIconClass(alert.tipo),
      timelineColor: this.timelineColor(alert.nivel)
    };
  }

  cardIconClass(tipo: DocumentType): string {
    switch (tipo) {
      case 'soat':
        return 'soat-icon';

      case 'tecnomecanica':
        return 'tech-icon';

      case 'aceite':
        return 'oil-icon';

      default:
        return 'alert-icon';
    }
  }

  private timelineColor(nivel: DocumentAlert['nivel']): string {
    const s = this.uiStatus(nivel);
    if (s === 'red') return '#EF4444';
    if (s === 'yellow') return '#FBBF24';
    return '#22C55E';
  }

  private alertEmoji(nivel: DocumentAlert['nivel']): string {
    const s = this.uiStatus(nivel);
    if (s === 'red') return '🔴';
    if (s === 'yellow') return '🟡';
    return '🟢';
  }

  private alertDotBg(nivel: DocumentAlert['nivel']): string {
    const s = this.uiStatus(nivel);
    if (s === 'red') return 'rgba(239,68,68,0.1)';
    if (s === 'yellow') return 'rgba(251,191,36,0.1)';
    return 'rgba(34,197,94,0.1)';
  }

  private startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  private documentLabel(type: string): string {
    switch (type) {
      case 'SOAT':
        return 'SOAT';
      case 'TECHNOMECHANICAL':
        return 'Tecnomecánica';
      case 'LICENSE':
        return 'Licencia';
      case 'TAX':
        return 'Impuesto';
      default:
        return type;
    }
  }

  private maintenanceLabel(type: string): string {
    switch (type) {
      case 'OIL':
        return 'Cambio de aceite';
      case 'TIRES':
        return 'Llantas';
      case 'BRAKES':
        return 'Frenos';
      case 'CHAIN':
        return 'Cadena';
      case 'BATTERY':
        return 'Batería';
      default:
        return 'Mantenimiento';
    }
  }
}
