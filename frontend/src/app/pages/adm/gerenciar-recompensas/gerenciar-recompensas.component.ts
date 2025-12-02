import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { RecompensasService, Recompensa } from '../../../services/recompensas.service';
import { RecompensaCardComponent } from '../../../components/recompensas/adm/recompensa-card/recompensa-card.component';
import { RecompensaFormComponent } from '../../../components/recompensas/adm/recompensa-form/recompensa-form.component';


@Component({
  selector: 'app-gerenciar-recompensas',
  templateUrl: './gerenciar-recompensas.component.html',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    FeatherModule,
    RecompensaCardComponent,
    RecompensaFormComponent
  ]
})
export class GerenciarRecompensasComponent implements OnInit {
  recompensas: Recompensa[] = [];
  showForm = false;
  editingRecompensa: Recompensa | null = null;
  isLoading = false;
  isSubmitting = false;

  constructor(private recompensasService: RecompensasService) {}

  ngOnInit() {
    this.carregarRecompensas();
  }

  carregarRecompensas() {
    this.isLoading = true;
    this.recompensasService.getTodasRecompensas().subscribe({
      next: (recompensas) => {
        this.recompensas = recompensas;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
      }
    });
  }

  novaRecompensa() {
    this.editingRecompensa = null;
    this.showForm = true;
  }

  onSubmit(data: any) {
    this.isSubmitting = true;

    if (this.editingRecompensa) {
      this.recompensasService.atualizarRecompensa(this.editingRecompensa.id, data).subscribe({
        next: (recompensaAtualizada) => {
          this.carregarRecompensas();
          this.showForm = false;
          this.editingRecompensa = null;
          this.isSubmitting = false;
        },
        error: (error) => {
          this.isSubmitting = false;
        }
      });
    } else {
      this.recompensasService.criarRecompensa(data).subscribe({
        next: (novaRecompensa) => {
          this.carregarRecompensas();
          this.showForm = false;
          this.isSubmitting = false;
        },
        error: (error) => {
          this.isSubmitting = false;
        }
      });
    }
  }

  onCancel() {
    this.showForm = false;
    this.editingRecompensa = null;
    this.isSubmitting = false;
  }

  onEdit(recompensa: Recompensa) {
    this.editingRecompensa = recompensa;
    this.showForm = true;
  }

  onDelete(id: string) {
    
    if (confirm('Tem certeza que deseja excluir esta recompensa?')) {
      this.recompensasService.excluirRecompensa(id).subscribe({
        next: () => {
          this.carregarRecompensas();
        },
        error: (error) => {
          alert('Erro ao excluir recompensa. Tente novamente.');
        }
      });
    }
  }

  getRecompensasAtivasCount(): number {
    return this.recompensas.filter(r => r.status === 'Ativa').length;
  }

  getRecompensasEsgotadasCount(): number {
    return this.recompensas.filter(r => r.status === 'Esgotada').length;
  }

  getRecompensasBaixoEstoqueCount(): number {
    return this.recompensas.filter(r => r.estoque > 0 && r.estoque <= 10).length;
  }
}