import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitacoesService } from '../../../services/solicitacoes.service';
import { PontosService } from '../../../services/pontos.service';
import { AuthService } from '../../../services/auth.service';
import { SolicitacaoPontos } from '../../../models/solicitacao-pontos.model';
import { Transacao } from '../../../models/transacao.model';
import { FeatherModule } from 'angular-feather';

@Component({
  selector: 'app-meus-pontos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FeatherModule
  ],
  templateUrl: './meus-pontos.component.html'
})
export class MeusPontosComponent implements OnInit {
  // Estados
  isLoading = false;
  isSubmitting = false;
  showForm = false;

  // Dados
  minhasSolicitacoes: SolicitacaoPontos[] = [];
  minhasTransacoes: Transacao[] = [];

  // Formulário
  formData = {
    numero_comanda: '',
    pontos_solicitados: '',
    descricao: ''
  };

  // Stats calculados
  pontosAtuais = 0;
  totalAcumulado = 0;
  totalResgatado = 0;
  solicitacoesPendentes = 0;

  // Serviços
  private solicitacoesService = inject(SolicitacoesService);
  private pontosService = inject(PontosService);
  private authService = inject(AuthService);

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.isLoading = true;

      // Carregar transações
    this.pontosService.getTransacoesPorCliente('1').subscribe({
      next: (transacoes) => {
        this.minhasTransacoes = transacoes;
        this.calcularEstatisticas();
      },
      error: (error) => {
        console.error('Erro ao carregar transações:', error);
        this.isLoading = false;
      }
    });

    // Carregar solicitações
    this.solicitacoesService.getMinhasSolicitacoes().subscribe({
      next: (solicitacoes) => {
        this.minhasSolicitacoes = solicitacoes;
        this.solicitacoesPendentes = solicitacoes.filter(s => s.status === 'Pendente').length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar solicitações:', error);
        this.isLoading = false;
      }
    });
  }

  calcularEstatisticas() {
    this.totalAcumulado = this.minhasTransacoes
      .filter(t => t.tipo === 'Acúmulo')
      .reduce((sum, t) => sum + (t.pontos || 0), 0);

    this.totalResgatado = this.minhasTransacoes
      .filter(t => t.tipo === 'Resgate')
      .reduce((sum, t) => sum + (t.pontos || 0), 0);

    this.pontosAtuais = this.totalAcumulado - this.totalResgatado;
  }

  // Método para abrir o formulário (corrigido o nome)
  abrirFormulario() {
    this.showForm = true;
  }

  // Método para fechar o formulário (corrigido o nome)
  fecharFormulario() {
    this.showForm = false;
    this.resetForm();
  }

  onSubmit() {
    if (this.formData.numero_comanda && this.formData.pontos_solicitados && this.formData.descricao) {
      this.isSubmitting = true;
      
      const solicitacaoData = {
        numero_comanda: this.formData.numero_comanda,
        pontos_solicitados: parseInt(this.formData.pontos_solicitados),
        descricao: this.formData.descricao,
        cliente_id: '1', // Mock - substituir por ID do usuário logado
        cliente_nome: 'João Cliente', // Mock - substituir por nome do usuário logado
        data_solicitacao: new Date().toISOString().split('T')[0],
        status: 'Pendente' as const
      };

      this.solicitacoesService.criarSolicitacao(solicitacaoData).subscribe({
        next: () => {
          this.resetForm();
          this.showForm = false;
          this.carregarDados();
          this.isSubmitting = false;
        },
        error: (error) => {
          console.error('Erro ao criar solicitação:', error);
          this.isSubmitting = false;
        }
      });
    }
  }

  resetForm() {
    this.formData = { numero_comanda: '', pontos_solicitados: '', descricao: '' };
  }

  // Utilitários para template
  getProgressoMeta(): number {
    const proximaMeta = Math.ceil(this.pontosAtuais / 100) * 100 + 100;
    return ((this.pontosAtuais % 100) / 100) * 100;
  }

  getProximaMeta(): number {
    return Math.ceil(this.pontosAtuais / 100) * 100 + 100;
  }

  getIconeStatus(status: string): string {
    switch (status) {
      case 'Pendente': return 'clock';
      case 'Aprovada': return 'check-circle';
      case 'Recusada': return 'x-circle';
      default: return 'clock';
    }
  }

  getCorStatus(status: string): string {
    switch (status) {
      case 'Pendente': return 'text-yellow-600';
      case 'Aprovada': return 'text-green-600';
      case 'Recusada': return 'text-red-600';
      default: return 'text-gray-600';
    }
  }

  getBgCorStatus(status: string): string {
    switch (status) {
      case 'Pendente': return 'bg-yellow-100 text-yellow-800';
      case 'Aprovada': return 'bg-green-100 text-green-800';
      case 'Recusada': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  formatarData(data: string): string {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatarNumero(numero: number): string {
    return numero.toLocaleString('pt-BR');
  }
}