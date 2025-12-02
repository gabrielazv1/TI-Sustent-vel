import { Routes } from '@angular/router';

// ==========================================================
// 1. COMPONENTES DE AUTENTICAÇÃO E PÚBLICOS
// ==========================================================
import { LoginComponent } from './pages/autenticacao/login/login.component';
import { RegistroComponent } from './pages/autenticacao/registro/registro.component';
import { IndicadoresPublicosComponent } from './pages/publico/indicadores-publicos/indicadores-publicos.component'; 

// ==========================================================
// 2. COMPONENTES DE LAYOUT (Containers)
// ==========================================================
import { LayoutPublicoComponent } from './components/layouts/layout-publico/layout-publico.component'; 
import { LayoutAdminComponent } from './components/layouts/layout-admin/layout-admin.component'; 
import { LayoutAssistenteComponent } from './components/layouts/layout-assistente/layout-assistente.component'; 
import { LayoutClienteComponent } from './components/layouts/layout-cliente/layout-cliente.component'; 

// ==========================================================
// 3. COMPONENTES DE CONTEÚDO
// ==========================================================
// ADM (Localizados em pages/adm/)
import { InicioComponent } from './pages/adm/inicio/inicio.component'; 
import { RelatoriosComponent } from './pages/adm/relatorios/relatorios.component';
import { GestaoMetasComponent } from './pages/adm/gestao-metas/gestao-metas.component';
import { GerenciarRecompensasComponent } from './pages/adm/gerenciar-recompensas/gerenciar-recompensas.component';

// ASSISTENTE (Localizados em pages/adm/ ou pages/assistente/)
import { MateriaisComponent } from './pages/assistente/cadastrar-materiais/cadastrar-materiais.component';
import { GestaoPontosComponent } from './pages/assistente/gestao-pontos/gestao-pontos.component';

// CLIENTE (Localizados em pages/cliente/)
import { MeusPontosComponent } from './pages/cliente/meus-pontos/meus-pontos.component';
import { RecompensasComponent } from './pages/cliente/recompensas/recompensas.component';

// ==========================================================
// 4. GUARDS (Proteção de Rotas)
// ==========================================================
import { AuthRoleGuard } from './guards/auth-role.guard';

export const routes: Routes = [
  // ==========================================================
  // I. ROTAS PÚBLICAS / AUTH 
  // ==========================================================
  {
    path: '', 
    component: LayoutPublicoComponent, 
    children: [
      { path: '', component: IndicadoresPublicosComponent }, 
      { path: 'login', component: LoginComponent }, 
      { path: 'registro', component: RegistroComponent },
    ]
  },

  // ==========================================================
  // II. ROTAS PRIVADAS (Com Layout e Sidebar)
  // ==========================================================
  
  // A) LAYOUT DO ADMINISTRADOR (ESTRATÉGICO) - Só ADMIN
  {
    path: 'admin', 
    component: LayoutAdminComponent,
    canActivate: [AuthRoleGuard], // 🔒 Apenas UM guard
    data: { roles: ['ADMIN'] }, // 🎯 Apenas ADMIN
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }, 
      
      // Rotas Estratégicas (Exclusivas do Admin)
      { path: 'dashboard', component: InicioComponent },
      { path: 'relatorios', component: RelatoriosComponent },
      { path: 'gestao-metas', component: GestaoMetasComponent },
      { path: 'gerenciar-recompensas', component: GerenciarRecompensasComponent },
      
      // Rota Curinga para o ADM
      { path: '**', redirectTo: 'dashboard' } 
    ]
  },

  // B) LAYOUT DO ASSISTENTE (OPERACIONAL) - Só ASSISTENTE
  {
    path: 'assistente', 
    component: LayoutAssistenteComponent,
    canActivate: [AuthRoleGuard], // 🔒 Apenas UM guard
    data: { roles: ['ASSISTENTE'] }, // 🎯 Apenas ASSISTENTE
    children: [
      { path: '', redirectTo: 'cadastrar-materiais', pathMatch: 'full' }, 

      // Rotas Operacionais (Exclusivas do Assistente)
      { path: 'cadastrar-materiais', component: MateriaisComponent },
      { path: 'gestao-pontos', component: GestaoPontosComponent },
      
      // Rota Curinga para o ASSISTENTE
      { path: '**', redirectTo: 'cadastrar-materiais' } 
    ]
  },

  // C) LAYOUT DO CLIENTE - Só CLIENTE
  {
    path: 'cliente', 
    component: LayoutClienteComponent,
    canActivate: [AuthRoleGuard], // 🔒 Apenas UM guard
    data: { roles: ['CLIENTE'] }, // 🎯 Apenas CLIENTE
    children: [
      { path: '', redirectTo: 'pontos', pathMatch: 'full' },
      { path: 'indicadores', component: IndicadoresPublicosComponent }, 
      { path: 'pontos', component: MeusPontosComponent },
      { path: 'recompensas', component: RecompensasComponent },
      
      // Rota Curinga para o CLIENTE
      { path: '**', redirectTo: 'pontos' }
    ]
  },
  
  // ==========================================================
  // III. ROTA CURINGA PRINCIPAL
  // ==========================================================
  { path: '**', redirectTo: '' } 
];