export type QuoteStatus = 'draft' | 'review' | 'pending' | 'quoted' | 'accepted' | 'rejected' | 'expired' | 'cancelled';
export type OrderStatus = 'design' | 'approval' | 'production' | 'ready' | 'delivery' | 'completed';

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  initials: string;
}

export interface QuoteItem {
  id?: number;
  idTrabajo?: number;
  service: string;
  description: string;
  material?: string;
  quantity: number;
  dimensions?: string;
  base?: number;
  altura?: number;
  unidadBase?: 'm' | 'cm';
  unidadAltura?: 'm' | 'cm';
  areaTotal?: number;
  unitPrice?: number;
  subtotal?: number;
  referenceImage?: string;
}

export interface CreateQuoteTrabajoPayload {
  idTrabajo?: number;
  servicio: string;
  cantidad: number;
  base: number | null;
  altura: number | null;
  unidadBase: 'm' | 'cm';
  unidadAltura: 'm' | 'cm';
  descripcion?: string;
  material?: string;
  file?: File | null;
  archivoReferencia?: string;
}

export interface Quote {
  numericId: number;
  idSolicitud?: number;
  idCotizacion?: number;
  id: string;
  title: string;
  service: string;
  createdAt: string;
  updatedAt: string;
  validUntil?: string;
  status: QuoteStatus;
  estimatedTotal?: number;
  items: QuoteItem[];
  notes: string;
  referenceImage?: string;
  editable?: boolean;
  cancelable?: boolean;
  estadoAnticipo?: 'SIN_ENVIAR' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | null;
  pedidoCreado?: boolean;
  direccionDestino?: string | null;
  latitudDestino?: number | null;
  longitudDestino?: number | null;
}

export interface PortalAnticipo {
  anticipoMinimo: number;
  montoDeclarado: number | null;
  urlQr: string | null;
    fechaVencimientoQr: string | null;
  estado: 'SIN_ENVIAR' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
  urlComprobante: string | null;
  motivoRechazo: string | null;
  pedidoCreado: boolean;
}

export interface OrderEvent {
  label: string;
  date: string;
  completed: boolean;
  description: string;
}

export interface ClientOrder {
  id: string;
  quoteId: string;
  title: string;
  service: string;
  status: OrderStatus;
  progress: number;
  total: number;
  updatedAt: string;
  deliveryDate: string;
  events: OrderEvent[];
  stages?: { name: string; status: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' }[];
}

export interface ClientNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'quote' | 'order' | 'system';
  read: boolean;
}

export interface PublicService {
  idTrabajo: number;
  nombre: string;
  descripcion: string;
  foto: string;
}

