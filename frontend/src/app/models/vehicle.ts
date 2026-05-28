export interface Vehicle {
  id?: string;
  userId: string;
  placa: string;
  marca: string;
  modelo: string;
  anio?: number;
  fechaCompra?: string;
  createdAt?: string;
  documents?: any[];
  maintenances?: any[];

}

export type DocumentType = 'soat' | 'tecnomecanica' | 'aceite';

export interface DocumentAlert {
  tipo: DocumentType;
  etiqueta: string;
  fechaVencimiento: string;
  diasRestantes: number;
  nivel: 'ok' | 'warning' | 'danger';
  mensaje: string;
}
