import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../Core/Service/Auth/auth.service';
import { PortalDataService } from '../../../Core/Service/Portal/portal-data.service';

@Component({
  selector: 'app-pages-cotizaciones',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pages-cotizaciones.html',
  styleUrl: './pages-cotizaciones.css',
})
export class PagesCotizaciones {
  private readonly auth = inject(AuthService);
  private readonly portal = inject(PortalDataService);
  readonly currentUser = this.auth.currentUser;
  submitted = false;
  form = { title: '', service: 'Letreros luminosos', quantity: 1, dimensions: '', notes: '' };

  submit(): void {
    if (!this.form.title.trim() || !this.form.dimensions.trim()) return;
    this.portal.createQuote({
      title: this.form.title,
      service: this.form.service,
      notes: this.form.notes,
      items: [{ service: this.form.service, description: this.form.title, quantity: this.form.quantity, dimensions: this.form.dimensions }]
    });
    this.submitted = true;
  }

}
