import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

declare global { interface Window { L?: any; } }

const LEAFLET_VERSION = '1.9.4';
let leafletLoader: Promise<any> | null = null;

@Component({
  selector: 'app-google-map-picker',
  standalone: true,
  template: `<div #map class="map-canvas" role="application" aria-label="Mapa OpenStreetMap para seleccionar ubicación"></div>
    <div class="map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors</div>
    @if (error) { <p class="map-error">{{ error }}</p> }`,
  styles: [`.map-canvas{display:block;width:100%;height:280px;border-radius:12px;background:#111827;z-index:0}.map-attribution{margin-top:.35rem;text-align:right;color:#9ca3af;font-size:.65rem}.map-attribution a{color:#7dd3fc;text-decoration:underline}.map-error{margin:.5rem 0 0;color:#fbbf24;font-size:.75rem}`],
  imports: []
})
export class GoogleMapPickerComponent implements AfterViewInit, OnChanges, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  @ViewChild('map') mapElement!: ElementRef<HTMLDivElement>;
  @Input() latitud: number | null = null;
  @Input() longitud: number | null = null;
  @Output() ubicacionSeleccionada = new EventEmitter<{ latitud: number; longitud: number }>();
  error = '';
  private map: any;
  private marker: any;
  private initialized = false;

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const leaflet = await this.loadLeaflet();
      const initial = this.currentPoint();
      this.map = leaflet.map(this.mapElement.nativeElement, { scrollWheelZoom: false }).setView([initial.lat, initial.lng], this.latitud != null ? 16 : 13);
      leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(this.map);
      this.map.on('click', (event: any) => this.setPoint(event.latlng));
      if (this.latitud != null && this.longitud != null) {
        this.marker = leaflet.marker(initial, { draggable: true, title: 'Ubicación de entrega o instalación' }).addTo(this.map);
        this.marker.on('dragend', (event: any) => this.setPoint(event.target.getLatLng()));
      }
      this.initialized = true;
    } catch { this.error = 'No se pudo cargar el mapa. Revisa tu conexión e inténtalo de nuevo.'; }
  }

  ngOnDestroy(): void { this.map?.remove(); }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.initialized && (changes['latitud'] || changes['longitud']) && this.latitud != null && this.longitud != null) {
      const point = this.currentPoint();
      if (this.marker) this.marker.setLatLng(point);
      else this.marker = window.L.marker(point, { draggable: true, title: 'Ubicación de entrega o instalación' }).addTo(this.map)
        .on('dragend', (event: any) => this.setPoint(event.target.getLatLng()));
      this.map.panTo(point);
    }
  }

  private currentPoint(): { lat: number; lng: number } {
    return this.latitud != null && this.longitud != null
      ? { lat: Number(this.latitud), lng: Number(this.longitud) }
      : { lat: -21.5355, lng: -64.7296 };
  }

  private setPoint(position: { lat: number; lng: number }): void {
    const point = { lat: Number(position.lat), lng: Number(position.lng) };
    if (this.marker) this.marker.setLatLng(point);
    else this.marker = window.L.marker(point, { draggable: true, title: 'Ubicación de entrega o instalación' }).addTo(this.map)
      .on('dragend', (event: any) => this.setPoint(event.target.getLatLng()));
    this.ubicacionSeleccionada.emit({ latitud: point.lat, longitud: point.lng });
  }

  private loadLeaflet(): Promise<any> {
    if (window.L) return Promise.resolve(window.L);
    if (!leafletLoader) {
      leafletLoader = new Promise((resolve, reject) => {
        const cssHref = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
        if (!document.querySelector(`link[href="${cssHref}"]`)) {
          const link = document.createElement('link');
          link.rel = 'stylesheet'; link.href = cssHref; document.head.appendChild(link);
        }
        const existing = document.querySelector<HTMLScriptElement>('script[data-leaflet]');
        if (existing) { existing.addEventListener('load', () => window.L ? resolve(window.L) : reject()); existing.addEventListener('error', reject); return; }
        const script = document.createElement('script');
        script.dataset['leaflet'] = 'true';
        script.src = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;
        script.async = true; script.onload = () => window.L ? resolve(window.L) : reject(); script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return leafletLoader;
  }
}
