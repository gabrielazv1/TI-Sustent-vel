import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { Material } from '../../../models/material.model';


@Component({
  selector: 'app-material-card',
  standalone: true,
  imports: [CommonModule, FeatherModule],
  templateUrl: './material-card.component.html',
})
export class MaterialCardComponent {
  @Input() material!: Material;
  @Output() edit = new EventEmitter<Material>();
  @Output() delete = new EventEmitter<string>();

  public materialColors: { [key: string]: string } = {
    'Papel': 'border-l-emerald-500 bg-emerald-50',
    'Óleo': 'border-l-amber-500 bg-amber-50',
    'Alimentos': 'border-l-rose-500 bg-rose-50',
    'Plástico': 'border-l-blue-500 bg-blue-50',
    'Metal': 'border-l-slate-500 bg-slate-50',
    'Vidro': 'border-l-cyan-500 bg-cyan-50'
  };

  public formatarData(data: string): string {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  public onEdit(): void {
    this.edit.emit(this.material);
  }

  public onDelete(): void {
    this.delete.emit(this.material.id!);
  }
}