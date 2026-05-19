import { DocumentAlert, Vehicle } from './vehicle';

export interface AlertaListItem {
  vehicle: Vehicle;
  alert: DocumentAlert;
  emoji: string;
  dotBg: string;
  statusLabel: string;
  formattedDate: string;
}

export interface AlertasViewModel {
  loading: boolean;
  items: AlertaListItem[];
}
