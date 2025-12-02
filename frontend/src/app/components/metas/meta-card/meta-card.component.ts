import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { Meta } from '../../../models/meta.model';

@Component({
  selector: 'app-meta-card',
  standalone: true,
  imports: [CommonModule, FeatherModule],
  templateUrl: './meta-card.component.html',
})
export class MetaCardComponent {
  @Input() meta!: any;
  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<string>();

  public get diasRestantes(): number {
    const dataFim = new Date(this.meta.data_fim);
    const hoje = new Date();
    return Math.ceil((dataFim.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  }

  public get emRisco(): boolean {
    return this.diasRestantes <= 7 && 
           this.meta.porcentagem < 80 && 
           this.meta.status === 'Ativa';
  }

  public get statusColors(): any {
    return {
      Ativa: 'bg-blue-100 text-blue-800',
      Concluída: 'bg-green-100 text-green-800',
      Cancelada: 'bg-gray-100 text-gray-800'
    };
  }

  public formatarData(data: string): string {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR');
  }

  public onEdit(): void {
    this.edit.emit(this.meta);
  }

  public onDelete(): void {
    this.delete.emit(this.meta.id);
  }

  public getProgressoWidth(): number {
    return Math.min(this.meta.porcentagem, 100);
  }
}