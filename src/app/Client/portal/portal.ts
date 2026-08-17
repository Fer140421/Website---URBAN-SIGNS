import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../Core/Service/Auth/auth.service';
import { PortalDataService } from '../../Core/Service/Portal/portal-data.service';
import { HeaderLanding } from '../../Core/Layout/landing-page/header-landing/header-landing';

@Component({
  selector: 'app-portal',
  imports: [CommonModule, HeaderLanding, RouterLink],
  templateUrl: './portal.html'
})
export class Portal {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly data = inject(PortalDataService);
  readonly user = this.auth.currentUser;
  readonly view = () => this.route.snapshot.data['view'] ?? 'overview';

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/landing/home']);
  }
}
