import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export type UserRole = 'ADMIN' | 'ASSISTENTE' | 'CLIENTE' | 'PUBLICO';

export interface User {
  email: string;
  role: UserRole | null;
  nome: string | null;
}

export interface UserResponse {
  usuario: User;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public currentUser = signal<User | null>(null);

  constructor(private router: Router) { 
    this.loadUserFromStorage();
  }

  /**
   * Carrega usuário do localStorage
   */
  private loadUserFromStorage(): void {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        this.currentUser.set(JSON.parse(storedUser));
      }
    } catch {
    }
  }

  /**
   * Salva usuário no localStorage
   */
  private saveUserToStorage(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  /**
   * Limpa dados do localStorage
   */

  public async login(email: string, senha: string): Promise<void> {
    const dadosLogin = {
      email: email,
      senha: senha,
      role: null,
      nome: null
    };

    try {
      const loginResponse = await this.realizarlogin(dadosLogin);

      if (!loginResponse?.usuario?.role) {
        throw new Error('Credenciais inválidas');
      }

      this.currentUser.set(loginResponse.usuario);
      this.saveUserToStorage(loginResponse.usuario);
      localStorage.setItem('token', loginResponse.token);

      this.redirect(loginResponse.usuario.role);

    } catch (error) {
      console.error("Erro no login:", error);
      throw error;
    }
  }

  private redirect(tipo: UserRole): void {
    const routes: Record<Exclude<UserRole, 'PUBLICO'>, string> = {
      'ADMIN': '/admin/dashboard',
      'ASSISTENTE': '/admin/cadastrar-materiais', 
      'CLIENTE': '/cliente/pontos'
    };

    if (tipo !== 'PUBLICO' && tipo in routes) {
      const route = routes[tipo as Exclude<UserRole, 'PUBLICO'>];
      this.router.navigate([route]);
    } else {
      throw new Error(`Tipo de usuário inválido: ${tipo}`);
    }
  }

  private async realizarlogin(dadosLogin: Omit<User, 'role' | 'nome'> & { role: null; nome: null }): Promise<UserResponse | null> {
    try {
      const response = await fetch("https://sustentavel.onrender.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dadosLogin),
      });

      const rawData: any = await response.json();

      // Verificar se o backend retornou uma mensagem de erro mesmo com status 200
      if (rawData?.message && (rawData.message.includes('incorreto') || rawData.message.includes('não existe') || rawData.message.includes('inválido') || rawData.message.includes('encontrado'))) {
        const error = new Error(rawData.message);
        (error as any).status = 401;
        throw error;
      }

      // Se o backend retornou erro explícito
      if (!response.ok) {
        const error = new Error(rawData?.message || 'Erro no login');
        (error as any).status = response.status;
        throw error;
      }

      // Verificar se tem usuário na resposta
      if (!rawData?.usuario) {
        const error = new Error('Credenciais inválidas');
        (error as any).status = 401;
        throw error;
      }

      // Mapeamento dos dados
      const backendUsuario = rawData.usuario ?? {};
      const mappedRole = (backendUsuario.role || backendUsuario.tipo)?.toUpperCase();

      const mappedUser: User = {
        email: backendUsuario.email || dadosLogin.email,
        role: (mappedRole as UserRole) || null,
        nome: backendUsuario.nome || null
      };

      const mappedResponse: UserResponse = {
        usuario: mappedUser,
        token: rawData.token || ''
      };

      return mappedResponse;

    } catch (error) {
      console.error("Erro no login:", error);
      throw error;
    }
  }

  public logout(): void {
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  public getRole(): UserRole {
    return this.currentUser()?.role || 'PUBLICO';
  }

  public isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }
}