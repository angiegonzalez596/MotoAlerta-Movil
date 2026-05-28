import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { DocumentAlert } from '../models/vehicle';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly notifiedKey = 'ma_notified_alerts';

  async requestPermissions(): Promise<boolean> {
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  }

  async notifyUrgentAlerts(alerts: DocumentAlert[]) {
    const granted = await this.requestPermissions();
    if (!granted) return;

    const notified = this.getNotified();

    const urgentAlerts = alerts.filter(
      (alert) => alert.nivel !== 'ok'
    );

    for (const [index, alert] of urgentAlerts.entries()) {
      const key = `${alert.etiqueta}-${alert.fechaVencimiento}-${alert.diasRestantes}`;

      if (notified.includes(key)) continue;

      await LocalNotifications.schedule({
        notifications: [
          {
            id: Date.now() + index,
            title: `MotoAlerta: ${alert.etiqueta}`,
            body: alert.mensaje,
            schedule: {
              at: new Date(Date.now() + 1000 + index * 500)
            }
          }
        ]
      });

      notified.push(key);
    }


    localStorage.setItem(this.notifiedKey, JSON.stringify(notified));
  }


  private getNotified(): string[] {
    const raw = localStorage.getItem(this.notifiedKey);
    if (!raw) return [];

    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  async scheduleVehicleAlerts(vehicle: any): Promise<void> {
    const alerts: DocumentAlert[] = [];

    if (vehicle.soat) {
      alerts.push({
        tipo: 'soat',
        etiqueta: 'SOAT',
        fechaVencimiento: vehicle.soat,
        diasRestantes: 0,
        nivel: 'ok',
        mensaje: 'Recordatorio SOAT'
      });
    }

    if (vehicle.tecnomecanica) {
      alerts.push({
        tipo: 'tecnomecanica',
        etiqueta: 'Tecnomecánica',
        fechaVencimiento: vehicle.tecnomecanica,
        diasRestantes: 0,
        nivel: 'ok',
        mensaje: 'Recordatorio Tecnomecánica'
      });
    }

    if (vehicle.aceite) {
      alerts.push({
        tipo: 'aceite',
        etiqueta: 'Cambio de aceite',
        fechaVencimiento: vehicle.aceite,
        diasRestantes: 0,
        nivel: 'ok',
        mensaje: 'Recordatorio cambio de aceite'
      });
    }

    await this.notifyUrgentAlerts(alerts);
  }
}