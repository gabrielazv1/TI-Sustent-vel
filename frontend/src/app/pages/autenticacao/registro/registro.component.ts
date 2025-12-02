import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { RouterLink } from '@angular/router';

// Components
import { ModalComponent } from '../../../components/ui/modal/modal.component';
import { TermosUsoComponent } from '../../legal/termos-uso/termos-uso.component';
import { PoliticaPrivacidadeComponent } from '../../legal/politica-privacidade/politica-privacidade.component';

// Services
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FeatherModule, 
    RouterLink,
    ModalComponent,
    TermosUsoComponent,
    PoliticaPrivacidadeComponent
  ],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  registroForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  // Controles dos modais
  showTermsModal = false;
  showPrivacyModal = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.registroForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]], 
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      terms: [false, Validators.requiredTrue]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  // Métodos para abrir/fechar modais
  openTermsModal(event: Event) {
    event.preventDefault();
    this.showTermsModal = true;
  }

  openPrivacyModal(event: Event) {
    event.preventDefault();
    this.showPrivacyModal = true;
  }

  closeTermsModal() {
    this.showTermsModal = false;
  }

  closePrivacyModal() {
    this.showPrivacyModal = false;
  }

  // Validador customizado para confirmar senha
  private passwordMatchValidator(control: AbstractControl) {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      confirmPassword?.setErrors(null);
      return null;
    }
  }

  async onSubmit() {
    // Reset mensagens
    this.errorMessage = '';
    this.successMessage = '';

    // Validação do formulário
    if (this.registroForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;

    try {
      const userData = this.registroForm.value;
      
      // TODO: Implementar chamada real para registro no AuthService
      await this.simulateRegistration(userData);
      
      // Sucesso
      this.successMessage = 'Conta criada com sucesso! Redirecionando...';
      
      // Simular redirecionamento após 2 segundos
      setTimeout(() => {
        // this.router.navigate(['/login']);
        console.log('Redirecionar para login');
      }, 2000);

    } catch (error: any) {
      this.handleRegistrationError(error);
    } finally {
      this.isLoading = false;
    }
  }

  // Simulação de registro - substituir pela chamada real
  private async simulateRegistration(userData: any): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simular erro aleatório para teste (remover depois)
        if (Math.random() > 0.7) {
          const errors = [
            { message: 'Email já cadastrado', status: 409 },
            { message: 'CPF já existe', status: 409 },
            { message: 'Erro de conexão', status: 0 }
          ];
          const error = errors[Math.floor(Math.random() * errors.length)];
          reject(error);
        } else {
          resolve();
        }
      }, 1500);
    });
  }

  private markFormGroupTouched() {
    Object.keys(this.registroForm.controls).forEach(key => {
      const control = this.registroForm.get(key);
      control?.markAsTouched();
    });
  }

  private handleRegistrationError(error: any) {
    console.error('Erro no registro:', error);
    
    const errorMessage = error?.message?.toLowerCase() || '';
    
    if (errorMessage.includes('email') || error?.status === 409) {
      this.errorMessage = 'Este email já está cadastrado. Tente fazer login ou use outro email.';
    } else if (errorMessage.includes('cpf')) {
      this.errorMessage = 'Este CPF já está cadastrado em nossa base.';
    } else if (errorMessage.includes('network') || error?.status === 0) {
      this.errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
    } else {
      this.errorMessage = 'Erro ao criar conta. Tente novamente.';
    }

    // Auto-esconder a mensagem de erro após 5 segundos
    setTimeout(() => {
      this.errorMessage = '';
    }, 5000);
  }

  // Getters para validação no template
  get name() { return this.registroForm.get('name'); }
  get email() { return this.registroForm.get('email'); }
  get cpf() { return this.registroForm.get('cpf'); }
  get password() { return this.registroForm.get('password'); }
  get confirmPassword() { return this.registroForm.get('confirmPassword'); }
  get terms() { return this.registroForm.get('terms'); }

  // Método para verificar se campo é inválido e foi tocado
  isFieldInvalid(fieldName: string): boolean {
    const field = this.registroForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Método para obter mensagem de erro específica
  getFieldErrorMessage(fieldName: string): string {
    const field = this.registroForm.get(fieldName);
    
    if (field?.errors?.['required']) {
      return 'Este campo é obrigatório';
    } else if (field?.errors?.['email']) {
      return 'Por favor, digite um email válido';
    } else if (field?.errors?.['minlength']) {
      const requiredLength = field.errors?.['minlength']?.requiredLength;
      if (fieldName === 'name') {
        return `O nome deve ter pelo menos ${requiredLength} caracteres`;
      }
      return `A senha deve ter pelo menos ${requiredLength} caracteres`;
    } else if (field?.errors?.['pattern']) {
      if (fieldName === 'cpf') {
        return 'CPF deve conter exatamente 11 números';
      }
    } else if (field?.errors?.['passwordMismatch']) {
      return 'As senhas não coincidem';
    }
    
    return '';
  }
}