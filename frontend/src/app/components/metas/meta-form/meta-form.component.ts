import { Component, Input, Output, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { Meta } from '../../../models/meta.model';

@Component({
  selector: 'app-meta-form',
  standalone: true,
  imports: [CommonModule, FormsModule, FeatherModule],
  templateUrl: './meta-form.component.html',
})
export class MetaFormComponent implements OnInit {
  @ViewChild('metaForm') metaForm!: NgForm;
  @Input() meta: Meta | null = null;
  @Output() submit = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  public formData: any = {
    titulo: "",
    descricao: "",
    tipo_material: "Todos",
    valor_meta: "",
    periodo: "Mensal",
    data_inicio: "",
    data_fim: "",
    status: "Ativa",
  };

  // Opções para os selects
  public periodos = [
    { value: 'Mensal', label: 'Mensal' },
    { value: 'Trimestral', label: 'Trimestral' },
    { value: 'Anual', label: 'Anual' }
  ];

  public tiposMaterial = [
    { value: 'Todos', label: 'Todos' },
    { value: 'Papel', label: 'Papel' },
    { value: 'Óleo', label: 'Óleo' },
    { value: 'Alimentos', label: 'Alimentos' },
    { value: 'Plástico', label: 'Plástico' },
    { value: 'Metal', label: 'Metal' },
    { value: 'Vidro', label: 'Vidro' }
  ];

  public statusOptions = [
    { value: 'Ativa', label: 'Ativa' },
    { value: 'Concluída', label: 'Concluída' },
    { value: 'Cancelada', label: 'Cancelada' }
  ];

  public submitted = false;
  public canSubmit = false;

  ngOnInit(): void {
    if (this.meta) {
      this.formData = { ...this.meta };
      // Garante que valor_meta seja string para o input
      this.formData.valor_meta = this.meta.valor_meta.toString();
    }
  }

  public onSubmit(): void {
    this.submitted = true;
    
    // Verifica se o formulário é válido
    if (this.metaForm.invalid) {
      console.log('❌ Formulário de meta inválido, bloqueando envio');
      this.canSubmit = false;
      return;
    }

    // Verifica se data fim é maior que data início
    if (this.formData.data_fim <= this.formData.data_inicio) {
      console.log('❌ Data de término deve ser maior que data de início');
      this.canSubmit = false;
      return;
    }

    this.canSubmit = true;
    
    const dataToSubmit = {
      ...this.formData,
      valor_meta: parseFloat(this.formData.valor_meta)
    };
    
    console.log('✅ Formulário de meta válido, enviando:', dataToSubmit);
    this.submit.emit(dataToSubmit);
  }

  public onCancel(): void {
    this.cancel.emit();
  }

  // Método para verificar se campo é inválido
  isFieldInvalid(fieldName: string): boolean {
    const field = this.metaForm?.controls[fieldName];
    return !!(field && field.invalid && (field.dirty || this.submitted));
  }

  // Verifica se data fim é válida
  isDataFimInvalid(): boolean {
    return this.submitted && this.formData.data_fim && this.formData.data_inicio && 
           this.formData.data_fim <= this.formData.data_inicio;
  }
}