import { Component, inject } from '@angular/core';

import { AuthUser } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  private readonly authService = inject(AuthService);

  get user(): AuthUser | null {
    return this.authService.isAuthenticated() ? this.authService.getUser() : null;
  }

  userTypeLabel(userType: string): string {
    const labels: Record<string, string> = {
      ADMIN: 'Administrador',
      BUYER: 'Comprador',
      SELLER: 'Vendedor',
      BUYER_SELLER: 'Comprador e vendedor'
    };
    return labels[userType] ?? userType;
  }
}
