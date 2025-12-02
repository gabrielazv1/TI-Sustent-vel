import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PontosService } from '../../../services/pontos.service';
import { SolicitacoesService } from '../../../services/solicitacoes.service';
import { Transacao } from '../../../models/transacao.model';
import { SolicitacaoPontos } from '../../../models/solicitacao-pontos.model';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FeatherModule } from 'angular-feather';
import { RecusarSolicitacaoDialogComponent } from '../../../components/recusar-solicitacao-dialog/recusar-solicitacao-dialog.component';

@Component({
  selector: 'app-gestao-pontos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FeatherModule
  ],
  templateUrl: './gestao-pontos.component.html'
})
export class GestaoPontosComponent implements OnInit {

  transacoes: Transacao[] = [];
  solicitacoes: SolicitacaoPontos[] = [];

  isLoading = false;
  activeTab = 0;
  
  totalAcumulado = 0;
  totalResgatado = 0;
  saldoAtual = 0;

  tabs = [
    { label: 'Solicitações Pendentes', icon: 'clock', badge: 0 },
    { label: 'Histórico Completo', icon: 'archive', badge: null }
  ];

  filtroAtivo = 'todos';
  filtros = [
    { label: 'Todos', valor: 'todos', corAtivo: 'bg-blue-100 text-blue-800' },
    { label: 'Pendentes', valor: 'Pendente', corAtivo: 'bg-yellow-100 text-yellow-800' },
    { label: 'Aprovadas', valor: 'Aprovada', corAtivo: 'bg-green-100 text-green-800' },
    { label: 'Recusadas', valor: 'Recusada', corAtivo: 'bg-red-100 text-red-800' }
  ];

  private pontosService = inject(PontosService);
  private solicitacoesService = inject(SolicitacoesService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.isLoading = true;
    
    this.pontosService.getTransacoes().subscribe({
      next: (transacoes) => {
        this.transacoes = transacoes;
        this.calcularEstatisticas();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar transações:', error);
        this.mostrarErro('Erro ao carregar transações');
        this.isLoading = false;
      }
    });

    this.solicitacoesService.getSolicitacoes().subscribe({
      next: (solicitacoes) => {
        this.solicitacoes = solicitacoes;
        this.tabs[0].badge = this.solicitacoesPendentes.length;
      },
      error: (error) => {
        console.error('Erro ao carregar solicitações:', error);
        this.mostrarErro('Erro ao carregar solicitações');
      }
    });
  }

  calcularEstatisticas() {
    this.totalAcumulado = this.transacoes
      .filter(t => t.tipo === 'Acúmulo')
      .reduce((sum, t) => sum + (t.pontos || 0), 0);

    this.totalResgatado = this.transacoes
      .filter(t => t.tipo === 'Resgate')
      .reduce((sum, t) => sum + (t.pontos || 0), 0);

    this.saldoAtual = this.totalAcumulado - this.totalResgatado;
  }

  get solicitacoesPendentes(): SolicitacaoPontos[] {
    return this.solicitacoes.filter(s => s.status === 'Pendente');
  }

  get solicitacoesResolvidas(): SolicitacaoPontos[] {
    return this.solicitacoes.filter(s => s.status !== 'Pendente');
  }

  get solicitacoesFiltradas(): SolicitacaoPontos[] {
    if (this.filtroAtivo === 'todos') {
      return this.solicitacoes;
    }
    return this.solicitacoes.filter(s => s.status === this.filtroAtivo);
  }

  aprovarSolicitacao(solicitacao: SolicitacaoPontos) {
    if (confirm(`Aprovar solicitação de ${solicitacao.pontos_solicitados} pontos para ${solicitacao.cliente_nome}?`)) {
      this.solicitacoesService.aprovarSolicitacao(solicitacao.id).subscribe({
        next: () => {
          this.mostrarSucesso('Solicitação aprovada com sucesso!');
          this.carregarDados();
        },
        error: (error) => {
          console.error('Erro ao aprovar solicitação:', error);
          this.mostrarErro('Erro ao aprovar solicitação');
        }
      });
    }
  }

  recusarSolicitacao(solicitacao: SolicitacaoPontos) {
    const dialogRef = this.dialog.open(RecusarSolicitacaoDialogComponent, {
      width: '500px',
      data: { solicitacao }
    });

    dialogRef.afterClosed().subscribe((motivo: string) => {
      if (motivo) {
        this.solicitacoesService.recusarSolicitacao(solicitacao.id, motivo).subscribe({
          next: () => {
            this.mostrarSucesso('Solicitação recusada com sucesso!');
            this.carregarDados();
          },
          error: (error) => {
            console.error('Erro ao recusar solicitação:', error);
            this.mostrarErro('Erro ao recusar solicitação');
          }
        });
      }
    });
  }

  getIconeStatus(status: string): string {
    switch (status) {
      case 'Aprovada': return 'check-circle';
      case 'Recusada': return 'x-circle';
      case 'Pendente': return 'clock';
      default: return 'help-circle';
    }
  }

  getCorStatus(status: string): string {
    switch (status) {
      case 'Aprovada': return 'text-green-600';
      case 'Recusada': return 'text-red-600';
      case 'Pendente': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  }

  getBgCorStatus(status: string): string {
    switch (status) {
      case 'Aprovada': return 'bg-green-100';
      case 'Recusada': return 'bg-red-100';
      case 'Pendente': return 'bg-yellow-100';
      default: return 'bg-gray-100';
    }
  }

  getCorTipo(tipo: string): string {
    return tipo === 'Acúmulo' ? 'text-green-600' : 'text-red-600';
  }

  getBgCorTipo(tipo: string): string {
    return tipo === 'Acúmulo' ? 'bg-green-100' : 'bg-red-100';
  }

  private mostrarSucesso(mensagem: string) {
    this.snackBar.open(mensagem, 'Fechar', { 
      duration: 3000,
      panelClass: ['sucesso-snackbar']
    });
  }

  private mostrarErro(mensagem: string) {
    this.snackBar.open(mensagem, 'Fechar', { 
      duration: 5000,
      panelClass: ['erro-snackbar']
    });
  }

  formatarData(data: string): string {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatarDataCompleta(data: string): string {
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