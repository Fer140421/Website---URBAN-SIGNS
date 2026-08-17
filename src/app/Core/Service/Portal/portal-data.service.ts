import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  ClientNotification,
  ClientOrder,
  Quote,
  QuoteItem,
  QuoteStatus
} from '../../Models/client-portal.model';

const DATA_KEY = 'urban-signs-portal-data';

interface PortalData {
  quotes: Quote[];
  orders: ClientOrder[];
  notifications: ClientNotification[];
}

@Injectable({ providedIn: 'root' })
export class PortalDataService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly data = signal<PortalData>(this.readData());

  readonly quotes = signal(this.data().quotes);
  readonly orders = signal(this.data().orders);
  readonly notifications = signal(this.data().notifications);

  createQuote(payload: { title: string; service: string; items: QuoteItem[]; notes: string }): Quote {
    const quote: Quote = {
      id: `COT-${String(Date.now()).slice(-4)}`,
      title: payload.title,
      service: payload.service,
      createdAt: this.today(),
      updatedAt: this.today(),
      status: 'review',
      items: payload.items,
      notes: payload.notes
    };

    this.quotes.update(items => [quote, ...items]);
    this.notifications.update(items => [
      {
        id: `notification-${Date.now()}`,
        title: 'Cotización enviada',
        message: `Recibimos tu solicitud ${quote.id}. Nuestro equipo la revisará pronto.`,
        date: 'Ahora',
        type: 'quote',
        read: false
      },
      ...items
    ]);
    this.persist();
    return quote;
  }

  getQuote(id: string): Quote | undefined {
    return this.quotes().find(quote => quote.id === id);
  }

  updateQuoteStatus(id: string, status: QuoteStatus): void {
    this.quotes.update(items => items.map(quote => quote.id === id ? {
      ...quote,
      status,
      updatedAt: this.today(),
      estimatedTotal: status === 'quoted' || status === 'accepted' ? quote.estimatedTotal ?? 2850 : quote.estimatedTotal
    } : quote));
    this.persist();
  }

  acceptQuote(id: string): void {
    const quote = this.getQuote(id);
    if (!quote) return;

    this.quotes.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'accepted',
      updatedAt: this.today()
    } : item));

    if (!this.orders().some(order => order.quoteId === id)) {
      const orderId = `PED-${String(Date.now()).slice(-3)}`;
      this.orders.update(items => [{
        id: orderId,
        quoteId: quote.id,
        title: quote.title,
        service: quote.service,
        status: 'approval',
        progress: 20,
        total: quote.estimatedTotal ?? 0,
        updatedAt: 'Ahora',
        deliveryDate: 'Por coordinar',
        events: [
          { label: 'Cotización aceptada', date: 'Ahora', completed: true, description: 'Recibimos tu aprobación y prepararemos el siguiente paso.' },
          { label: 'Confirmación de detalles', date: 'Próximamente', completed: false, description: 'Nuestro equipo se pondrá en contacto contigo.' },
          { label: 'En producción', date: 'Pendiente', completed: false, description: 'El proyecto pasará a producción después de confirmar detalles.' }
        ]
      }, ...items]);
    }

    this.notifications.update(items => [{
      id: `notification-${Date.now()}`,
      title: 'Pedido creado',
      message: `Tu aceptación de ${quote.id} generó un nuevo pedido para seguimiento.`,
      date: 'Ahora',
      type: 'order',
      read: false
    }, ...items]);
    this.persist();
  }

  markNotificationRead(id: string): void {
    this.notifications.update(items => items.map(item => item.id === id ? { ...item, read: true } : item));
    this.persist();
  }

  markAllNotificationsRead(): void {
    this.notifications.update(items => items.map(item => ({ ...item, read: true })));
    this.persist();
  }

  unreadNotifications(): number {
    return this.notifications().filter(item => !item.read).length;
  }

  private persist(): void {
    if (!this.browser) return;
    localStorage.setItem(DATA_KEY, JSON.stringify({
      quotes: this.quotes(),
      orders: this.orders(),
      notifications: this.notifications()
    } satisfies PortalData));
  }

  private readData(): PortalData {
    if (this.browser) {
      try {
        const stored = localStorage.getItem(DATA_KEY);
        if (stored) return JSON.parse(stored) as PortalData;
      } catch {
        // Use the demo data when browser storage is unavailable.
      }
    }

    return {
      quotes: [
        {
          id: 'COT-1048',
          title: 'Letrero luminoso para restaurante',
          service: 'Letreros',
          createdAt: '12 Jun 2025',
          updatedAt: '13 Jun 2025',
          validUntil: '28 Jun 2025',
          status: 'quoted',
          estimatedTotal: 2850,
          notes: 'Letrero frontal con iluminación LED cálida.',
          items: [{ service: 'Letrero luminoso', description: 'Letras corpóreas con acrílico', quantity: 1, dimensions: '3.00 x 0.80 m' }]
        },
        {
          id: 'COT-1039',
          title: 'Rotulación de flota vehicular',
          service: 'Rotulación',
          createdAt: '08 Jun 2025',
          updatedAt: '08 Jun 2025',
          status: 'review',
          notes: 'Aplicación de identidad visual en tres vehículos.',
          items: [{ service: 'Rotulación vehicular', description: 'Vinilo de corte y laminado', quantity: 3, dimensions: 'Por vehículo' }]
        },
        {
          id: 'COT-1015',
          title: 'Banners para evento corporativo',
          service: 'Impresión digital',
          createdAt: '21 May 2025',
          updatedAt: '22 May 2025',
          status: 'accepted',
          estimatedTotal: 1240,
          notes: 'Material resistente para uso exterior.',
          items: [{ service: 'Banner gran formato', description: 'Lona front de 13 oz', quantity: 6, dimensions: '0.80 x 2.00 m' }]
        }
      ],
      orders: [
        {
          id: 'PED-087', quoteId: 'COT-1015', title: 'Banners para evento corporativo', service: 'Impresión digital', status: 'production', progress: 68, total: 1240,
          updatedAt: 'Hoy, 10:24', deliveryDate: '20 Jun 2025',
          events: [
            { label: 'Solicitud aceptada', date: '22 May', completed: true, description: 'Confirmamos los detalles del proyecto.' },
            { label: 'Diseño aprobado', date: '24 May', completed: true, description: 'El arte final fue aprobado.' },
            { label: 'En producción', date: 'Hoy', completed: true, description: 'Tu pedido está siendo producido.' },
            { label: 'Listo para entrega', date: 'Próximamente', completed: false, description: 'Te avisaremos cuando esté listo.' }
          ]
        },
        {
          id: 'PED-072', quoteId: 'COT-0988', title: 'Señalización interior', service: 'Señalización', status: 'completed', progress: 100, total: 3680,
          updatedAt: '04 May 2025', deliveryDate: '04 May 2025',
          events: [
            { label: 'Pedido completado', date: '04 May', completed: true, description: 'Proyecto entregado correctamente.' }
          ]
        }
      ],
      notifications: [
        { id: 'n-1', title: 'Tu cotización está lista', message: 'La cotización COT-1048 ya puede ser revisada.', date: 'Hace 2 h', type: 'quote', read: false },
        { id: 'n-2', title: 'Tu pedido avanzó', message: 'El pedido PED-087 está en producción.', date: 'Ayer', type: 'order', read: false },
        { id: 'n-3', title: 'Bienvenido a Urban Signs', message: 'Desde aquí puedes gestionar todos tus proyectos.', date: '12 Jun', type: 'system', read: true }
      ]
    };
  }

  private today(): string {
    return new Intl.DateTimeFormat('es-BO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date());
  }
}
