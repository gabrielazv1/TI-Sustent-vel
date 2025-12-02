import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthRoleGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles = route.data['roles'] as UserRole[];
    const isLoggedIn = this.authService.isLoggedIn();
    const userRole = this.authService.getRole();

    // Se não está logado → vai para login
    if (!isLoggedIn) {
      this.router.navigate(['/login']);
      return false;
    }

    // Se a rota exige role específica e o usuário não tem → redireciona para a página inicial do perfil
    if (expectedRoles && expectedRoles.length > 0 && !expectedRoles.includes(userRole)) {
      switch(userRole) {
        case 'ADMIN':
          this.router.navigate(['/admin/dashboard']);
          break;
        case 'ASSISTENTE':
          this.router.navigate(['/assistente/cadastrar-materiais']);
          break;
        case 'CLIENTE':
          this.router.navigate(['/cliente/pontos']);
          break;
        default:
          this.router.navigate(['/']);
      }
      return false;
    }

    return true;
  }
}