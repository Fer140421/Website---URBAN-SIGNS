import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { SolicitudCotizacion } from './solicitud-cotizacion';

describe('SolicitudCotizacion', () => {
  let component: SolicitudCotizacion;
  let fixture: ComponentFixture<SolicitudCotizacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [SolicitudCotizacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SolicitudCotizacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
