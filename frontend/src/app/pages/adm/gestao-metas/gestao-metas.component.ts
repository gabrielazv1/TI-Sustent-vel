import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
;
import { MetaFormComponent } from '../../../components/metas/meta-form/meta-form.component';
import { MetaCardComponent } from '../../../components/metas/meta-card/meta-card.component';
import { ButtonComponent } from '../../../components/ui/button/button.component';
import { MetaService } from '../../../services/meta.service';
import { MaterialService } from '../../../services/material.service';
import { Meta } from '../../../models/meta.model';
import { Material } from '../../../models/material.model';

@Component({
  selector: 'app-gestao-metas',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MetaFormComponent,
    MetaCardComponent
  ],
  templateUrl: './gestao-metas.component.html',
})
export class GestaoMetasComponent implements OnInit {
  public showForm = false;
  public editingMeta: Meta | null = null;
  public metas: Meta[] = [];
  public materiais: Material[] = [];
  public isLoading = false;
  public metasComProgresso: any[] = [];
  public metasAtivas: any[] = [];
  public metasEmRisco: any[] = [];

  constructor(
    private metaService: MetaService,
    private materialService: MaterialService
  ) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  private carregarDados(): void {
    this.isLoading = true;
    
    // Carrega metas
    this.metaService.getMetas().subscribe({
      next: (metas) => {
        this.metas = metas;
        this.carregarMateriais();
      },
      error: (error) => {
        console.error('Erro ao carregar metas:', error);
        this.isLoading = false;
      }
    });
  }

  private carregarMateriais(): void {
    this.materialService.getMateriais().subscribe({
      next: (materiais) => {
        this.materiais = materiais;
        this.calcularProgressoMetas();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar materiais:', error);
        this.isLoading = false;
      }
    });
  }

  private calcularProgressoMetas(): void {
    this.metasComProgresso = this.metas.map(meta => {
      const materiaisFiltrados = meta.tipo_material === "Todos" 
        ? this.materiais 
        : this.materiais.filter(m => m.tipo === meta.tipo_material);
      
      const dataInicio = new Date(meta.data_inicio);
      const dataFim = new Date(meta.data_fim);
      const materiaisNoPeriodo = materiaisFiltrados.filter(m => {
        const dataMaterial = new Date(m.data);
        return dataMaterial >= dataInicio && dataMaterial <= dataFim;
      });

      const progresso = materiaisNoPeriodo.reduce((sum, m) => sum + m.quantidade, 0);
      const porcentagem = (progresso / meta.valor_meta) * 100;

      return {
        ...meta,
        progresso_atual: progresso,
        porcentagem: Math.min(porcentagem, 100),
      };
    });

    this.metasAtivas = this.metasComProgresso.filter(m => m.status === "Ativa");
    this.metasEmRisco = this.metasAtivas.filter(m => {
      const diasRestantes = Math.ceil((new Date(m.data_fim).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return diasRestantes <= 7 && m.porcentagem < 80;
    });
  }

  public novaMeta(): void {
    this.editingMeta = null;
    this.showForm = true;
  }

  public onSubmit(data: any): void {
    if (this.editingMeta) {
      this.metaService.atualizarMeta(this.editingMeta.id!, data).subscribe({
        next: () => {
          this.carregarDados();
          this.showForm = false;
          this.editingMeta = null;
        },
        error: (error) => console.error('Erro ao atualizar meta:', error)
      });
    } else {
      this.metaService.criarMeta(data).subscribe({
        next: () => {
          this.carregarDados();
          this.showForm = false;
        },
        error: (error) => console.error('Erro ao criar meta:', error)
      });
    }
  }

  public onCancel(): void {
    this.showForm = false;
    this.editingMeta = null;
  }

  public onEdit(meta: Meta): void {
    this.editingMeta = meta;
    this.showForm = true;
  }

  public onDelete(id: string): void {
    if (confirm("Tem certeza que deseja excluir esta meta?")) {
      this.metaService.excluirMeta(id).subscribe({
        next: () => {
          this.carregarDados();
        },
        error: (error) => console.error('Erro ao excluir meta:', error)
      });
    }
  }
  public getMetasConcluidasCount(): number {
    return this.metasComProgresso.filter(m => m.status === 'Concluída').length;
  }
}