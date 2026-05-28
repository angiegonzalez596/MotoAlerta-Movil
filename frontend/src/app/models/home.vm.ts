import { DocumentAlert, DocumentType, Vehicle } from './vehicle';

export interface AlertCardVm extends DocumentAlert {
  badgeClass: string;
  badgeLabel: string;
  statusLabel: string;
  iconClass: string;
  timelineColor: string;
}

export interface TimelineVm extends DocumentAlert {
  timelineColor: string;
  vehicle: Vehicle;
  category: 'document' | 'maintenance';
}

export interface HomeViewModel {
  loading: boolean;
  vehicles: Vehicle[];
  primary?: Vehicle;
  primaryAlerts: AlertCardVm[];
  timeline: TimelineVm[];
  overall: { text: string; dotClass: string };
}

export type { DocumentType };
