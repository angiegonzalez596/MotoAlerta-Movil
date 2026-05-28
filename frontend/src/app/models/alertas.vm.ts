import { DocumentAlert, Vehicle } from './vehicle';

export interface AlertaListItem {
  vehicle: Vehicle;
  alert: DocumentAlert;
  emoji: string;
  dotBg: string;
  statusLabel: string;
  formattedDate: string;
  category: 'document' | 'maintenance';
}

export interface AlertasViewModel {
  loading: boolean;
  items: AlertaListItem[];
  documentItems: AlertaListItem[];
  maintenanceItems: AlertaListItem[];
}
