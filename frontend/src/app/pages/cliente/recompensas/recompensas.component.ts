import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecompensasService } from '../../../services/recompensas.service';
import { AuthService } from '../../../services/auth.service';
import { RecompensaCardClienteComponent } from '../../../components/recompensas/cliente/recompensa-card/recompensa-card.component';
import { PontosService } from '../../../services/pontos.service';
import { FeatherModule } from 'angular-feather';
import {} from 'angular-feather/icons';

@Component({
  selector: 'app-recompensas-cliente',
  standalone: true,
  imports: [
    CommonModule,
    FeatherModule,
    RecompensaCardClienteComponent,
  ],
  templateUrl: './recompensas.component.html'
})
export class RecompensasComponent implements OnInit {
  // Estados
  isLoading = false;
  isResgatando = false;
  
  // Dados
  recompensas: any[] = [];
  vouchers: any[] = [];
  cliente: any = null;
  currentUser: any = null;
  pontosDisponiveis: number = 0;

  // Serviços
  private recompensasService = inject(RecompensasService);
  private authService = inject(AuthService);
  private pontosService = inject(PontosService);

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.isLoading = true;
    this.currentUser = this.authService.currentUser();

    // Carregar recompensas ativas
    this.recompensasService.getRecompensasAtivas().subscribe({
      next: (recompensas) => {
        this.recompensas = recompensas;
      },
      error: (error) => {
        console.error('Erro ao carregar recompensas:', error);
      }
    });

    // Carregar dados do cliente baseado no usuário logado
    if (this.currentUser?.email) {
      this.recompensasService.getClientePorEmail(this.currentUser.email).subscribe({
        next: (cliente) => {
          this.cliente = cliente;
          
          // Carregar pontos e vouchers do cliente
          if (cliente?.id) {
            this.carregarPontosCliente(cliente.id);
          } else {
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error('Erro ao carregar dados do cliente:', error);
          this.isLoading = false;
        }
      });
    } else {
      // Fallback para dados mock se não tiver usuário logado
      this.carregarDadosMock();
    }
  }

  private carregarPontosCliente(clienteId: string) {
    this.pontosService.getTransacoesPorCliente(clienteId).subscribe({
      next: (transacoes) => {
        // Calcular saldo de pontos baseado nas transações
        this.pontosDisponiveis = this.calcularSaldoPontos(transacoes);
        console.log('Pontos calculados:', this.pontosDisponiveis); // Debug
      },
      error: (error) => {
        console.error('Erro ao carregar transações:', error);
        this.pontosDisponiveis = 0;
      }
    });
  }

  private calcularSaldoPontos(transacoes: any[]): number {
    return transacoes.reduce((saldo, transacao) => {
      if (transacao.tipo === 'Acúmulo') {
        return saldo + transacao.pontos;
      } else if (transacao.tipo === 'Resgate') {
        return saldo - transacao.pontos;
      }
      return saldo;
    }, 0);
  }

  private carregarDadosMock() {
    // Carregar cliente mock
    this.recompensasService.getClientePorEmail('cliente@exemplo.com').subscribe({
      next: (cliente) => {
        this.cliente = cliente;
        
        // Carregar pontos e vouchers mock
        if (cliente?.id) {
          this.carregarPontosCliente(cliente.id);
        } else {
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Erro ao carregar dados do cliente:', error);
        this.isLoading = false;
      }
    });
  }

  handleResgatar(recompensa: any) {
    if (!this.cliente) {
      alert('Erro: Dados do cliente não carregados.');
      return;
    }

    this.isResgatando = true;

    this.recompensasService.resgatarRecompensa({
      recompensa,
      cliente: this.cliente,
      usuario: this.currentUser
    }).subscribe({
      next: (voucher) => {
        this.isResgatando = false;
        this.carregarDados(); // Recarrega os dados para atualizar pontos e vouchers
        alert(`Recompensa resgatada com sucesso! Código: ${voucher.codigo}`);
      },
      error: (error) => {
        this.isResgatando = false;
        console.error('Erro ao resgatar recompensa:', error);
        alert(error.message || 'Erro ao resgatar recompensa. Tente novamente.');
      }
    });
  }

  get vouchersAtivos(): any[] {
    return this.vouchers.filter(v => v.status === 'Ativo');
  }

  // Método para debug - pode remover depois
  get debugInfo(): string {
    return `Cliente: ${this.cliente?.nome || 'N/A'}, Pontos: ${this.pontosDisponiveis}, Recompensas: ${this.recompensas.length}, Vouchers: ${this.vouchers.length}`;
  }
}