import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { Recompensa } from '../../../../services/recompensas.service';

@Component({
  selector: 'app-recompensa-card',
  standalone: true,
  imports: [CommonModule, FeatherModule],
  templateUrl: './recompensa-card.component.html',
})
export class RecompensaCardComponent {
  @Input() recompensa!: Recompensa;
  @Output() edit = new EventEmitter<Recompensa>();
  @Output() delete = new EventEmitter<string>();

  public get emRisco(): boolean {
    return this.recompensa.estoque <= 10 && this.recompensa.status === 'Ativa';
  }

  public get statusColors(): any {
    return {
      Ativa: 'bg-green-100 text-green-800',
      Inativa: 'bg-gray-100 text-gray-800',
      Esgotada: 'bg-red-100 text-red-800'
    };
  }

  public onEdit(): void {
    this.edit.emit(this.recompensa);
  }

  public onDelete(): void {
    this.delete.emit(this.recompensa.id);
  }
}