import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { Recompensa } from '../../../../models/recompensa.model';

@Component({
  selector: 'app-recompensa-card-cliente',
  standalone: true,
  imports: [CommonModule, FeatherModule],
  templateUrl: './recompensa-card.component.html'
})
export class RecompensaCardClienteComponent implements OnChanges {
  @Input() recompensa!: Recompensa;
  @Input() pontosDisponiveis: number = 0;
  @Input() isLoading: boolean = false;
  @Output() resgatar = new EventEmitter<Recompensa>();

  percentualPontos: number = 0;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['pontosDisponiveis'] || changes['recompensa']) {
      this.calcularPercentual();
    }
  }

  private calcularPercentual() {
    if (this.recompensa?.pontos_necessarios > 0) {
      this.percentualPontos = Math.min(
        (this.pontosDisponiveis / this.recompensa.pontos_necessarios) * 100, 
        100
      );
    } else {
      this.percentualPontos = 0;
    }
  }

  get emRisco(): boolean {
    return this.recompensa.estoque <= 5;
  }

  get podeResgatar(): boolean {
    return this.pontosDisponiveis >= this.recompensa.pontos_necessarios && 
           this.recompensa.estoque > 0 &&
           this.recompensa.status === 'Ativa';
  }

  onResgatar() {
    if (this.podeResgatar && !this.isLoading) {
      this.resgatar.emit(this.recompensa);
    }
  }

  get textoBotao(): string {
    if (this.isLoading) return 'Processando...';
    if (this.recompensa.estoque === 0) return 'Esgotado';
    if (this.pontosDisponiveis < this.recompensa.pontos_necessarios) return 'Pontos insuficientes';
    return 'Resgatar';
  }
}