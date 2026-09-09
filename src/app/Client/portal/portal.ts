import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PortalAuthService } from '../../Core/portal-auth.service';
import { PortalDataService } from '../../Core/Service/Portal/portal-data.service';
import { HeaderLanding } from '../../Core/Layout/landing-page/header-landing/header-landing';

@Component({
  selector: 'app-portal',
  imports: [CommonModule, HeaderLanding, RouterLink],
  templateUrl: './portal.html'
})
export class Portal implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(PortalAuthService);
  readonly data = inject(PortalDataService);
  readonly user = this.auth.currentUser;
  readonly view = () => this.route.snapshot.data['view'] ?? 'overview';

  ngOnInit(): void {
    if (this.view() === 'quotes') {
      this.data.loadQuotes().subscribe();
    }
    if (this.view() === 'orders') {
      this.data.loadOrders().subscribe();
    }
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/landing/home']));
  }
}
