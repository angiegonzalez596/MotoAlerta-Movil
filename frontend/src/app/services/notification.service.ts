import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { Vehicle } from '../models/vehicle';
import { AlertService } from './alert.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private alertService: AlertService) {}

  async requestPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  }

  async scheduleVehicleAlerts(vehicle: Vehicle): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const alerts = this.alertService.getAlertsForVehicle(vehicle);
    const notifications: {
      id: number;
      title: string;
      body: string;
      schedule: { at: Date };
    }[] = [];

    let idBase = this.hashString(vehicle.id ?? vehicle.placa) * 100;

    for (const alert of alerts) {
      const offsets = this.alertService.getNotificationOffsets(
        alert.diasRestantes
      );
      const vencimiento = new Date(alert.fechaVencimiento);

      for (const daysBefore of offsets) {
        const at = new Date(vencimiento);
        at.setDate(at.getDate() - daysBefore);
        at.setHours(9, 0, 0, 0);

        if (at <= new Date()) {
          continue;
        }

        notifications.push({
          id: idBase++,
          title: 'MotoAlerta',
          body: `${vehicle.placa}: ${alert.etiqueta} vence en ${daysBefore} día(s)`,
          schedule: { at }
        });
      }
    }

    if (notifications.length === 0) {
      return;
    }

    await LocalNotifications.schedule({ notifications });
  }

  private hashString(value: string): number {
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash % 10000);
  }
}
