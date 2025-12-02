import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { MaterialService } from '../../../services/material.service';
import { Material } from '../../../models/material.model';
import { MaterialCardComponent } from '../../../components/materiais/material-card/material-card.component';
import { MaterialFormComponent } from '../../../components/materiais/material-form/material-form.component';

@Component({
  selector: 'app-materiais',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    FeatherModule,
    MaterialCardComponent,
    MaterialFormComponent
  ],
  templateUrl: './cadastrar-materiais.component.html',
})
export class MateriaisComponent implements OnInit {
  public materiais: Material[] = [];
  public isLoading = false;
  public showForm = false;
  public editingMaterial: Material | null = null;

  constructor(private materialService: MaterialService) {}

  ngOnInit(): void {
    this.carregarMateriais();
  }

  private carregarMateriais(): void {
    this.isLoading = true;
    this.materialService.getMateriais().subscribe({
      next: (materiais) => {
        this.materiais = materiais;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar materiais:', error);
        this.isLoading = false;
      }
    });
  }

  public abrirFormulario(): void {
    this.showForm = true;
    this.editingMaterial = null;
  }

  public fecharFormulario(): void {
    this.showForm = false;
    this.editingMaterial = null;
  }

  public onSubmit(data: any): void {
    if (this.editingMaterial) {
      this.materialService.atualizarMaterial(this.editingMaterial.id!, data).subscribe({
        next: () => {
          this.carregarMateriais();
          this.fecharFormulario();
        },
        error: (error) => console.error('Erro ao atualizar material:', error)
      });
    } else {
      this.materialService.criarMaterial(data).subscribe({
        next: () => {
          this.carregarMateriais();
          this.fecharFormulario();
        },
        error: (error) => console.error('Erro ao criar material:', error)
      });
    }
  }

  public onCancel(): void {
    this.fecharFormulario();
  }

  public onEdit(material: Material): void {
    this.editingMaterial = material;
    this.showForm = true;
  }

  public onDelete(id: string): void {
    if (confirm('Tem certeza que deseja excluir este material?')) {
      this.materialService.excluirMaterial(id).subscribe({
        next: () => {
          this.carregarMateriais();
        },
        error: (error) => console.error('Erro ao excluir material:', error)
      });
    }
  }
}