import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagesCotizaciones } from './pages-cotizaciones';

describe('PagesCotizaciones', () => {
  let component: PagesCotizaciones;
  let fixture: ComponentFixture<PagesCotizaciones>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagesCotizaciones]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagesCotizaciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
