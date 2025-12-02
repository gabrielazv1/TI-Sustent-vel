import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { RouterLink } from '@angular/router';

// 1. IMPORTAR o Serviço de Autenticação
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  // 2. Adicionar ReactiveFormsModule nos imports
  imports: [CommonModule, ReactiveFormsModule, FeatherModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      rememberMe: [false]
    });
  }

  async onSubmit() {
    // Reset mensagem de erro
    this.errorMessage = '';

    // Validação do formulário
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;

    try {
      const user = this.loginForm.value;
      await this.authService.login(user.email, user.password);
    } catch (error: any) {
      this.handleLoginError(error);
    } finally {
      this.isLoading = false;
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  private handleLoginError(error: any) {
    console.error('Erro no login:', error);
    
    if (error?.status === 401) {
      this.errorMessage = 'Sua senha está incorreta. Verifique e tente novamente.';
    } else if (error?.status === 404) {
      this.errorMessage = 'Esta conta não existe. Verifique e tente novamente.';
    } else if (error?.message?.includes('Network') || error?.status === 0) {
      this.errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
    } else {
      this.errorMessage = 'Erro ao fazer login. Tente novamente.';
    }

    // Auto-esconder a mensagem de erro após 5 segundos
    setTimeout(() => {
      this.errorMessage = '';
    }, 5000);
  }

  // Getters para validação no template
  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  // Método para verificar se campo é inválido e foi tocado
  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Método para obter mensagem de erro específica
  getFieldErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    
    if (field?.errors?.['required']) {
      return 'Este campo é obrigatório';
    } else if (field?.errors?.['email']) {
      return 'Por favor, digite um email válido';
    } else if (field?.errors?.['minlength']) {
      return `A senha deve ter pelo menos ${field.errors?.['minlength']?.requiredLength} caracteres`;
    }
    
    return '';
  }
}