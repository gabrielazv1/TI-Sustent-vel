import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FeatherModule } from 'angular-feather'; 

import { AuthService, UserRole } from '../../services/auth.service'; // Importa o AuthService

// =================================================================
// 1. DEFINIÇÃO DA LISTA COMPLETA DE LINKS COM PERMISSÕES (ROLES)
// A URL deve refletir a sua estrutura de rotas aninhadas.
// =================================================================

interface NavItem {
  title: string;
  url: string;
  icon: string;
  roles: UserRole[]; // Quais perfis podem ver este link
}

// Lista completa de todos os links do sistema
const allNavigationItems: NavItem[] = [
  // --- LINKS DE ADMIN (ESTRATÉGICO/EXCLUSIVO) ---
  {
    title: "Performance Ambiental",
    url: "/admin/dashboard", 
    icon: "layout",
    roles: ['ADMIN'], 
  },
  {
    title: "Relatórios",
    url: "/admin/relatorios",
    icon: "bar-chart-2",
    roles: ['ADMIN'],
  },
  {
    title: "Gestão de Metas",
    url: "/admin/gestao-metas",
    icon: "target",
    roles: ['ADMIN'],
  },
  {
    title: "Gerenciar Recompensas",
    url: "/admin/gerenciar-recompensas", 
    icon: "gift",
    roles: ['ADMIN'],
  },
  
  // --- LINKS DO ASSISTENTE (OPERACIONAL/EXCLUSIVO) ---
  {
    title: "Cadastrar Materiais",
    url: "/assistente/cadastrar-materiais",
    icon: "folder-plus",
    roles: ['ASSISTENTE'], 
  },
  {
    title: "Gestão de Pontos",
    url: "/assistente/gestao-pontos", 
    icon: "check-circle",
    roles: ['ASSISTENTE'], 
  },

  // --- LINKS DO CLIENTE ---
  {
    title: "Indicadores Públicos",
    url: "/cliente/indicadores",
    icon: "users",
    roles: ['CLIENTE'], 
  },
  {
    title: "Meus Pontos",
    url: "/cliente/pontos",
    icon: "award",
    roles: ['CLIENTE'], 
  },
  {
    title: "Recompensas",
    url: "/cliente/recompensas",
    icon: "package",
    roles: ['CLIENTE'], 
  },
];


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FeatherModule], 
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  
  public authService = inject(AuthService);

  public filteredLinks = computed(() => {
    const userRole = this.authService.getRole();

    if (userRole === 'PUBLICO') {
      return [];
    }

    return allNavigationItems.filter(item => item.roles.includes(userRole));
  });
}