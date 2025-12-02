import { Component, Input, Output, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { Material } from '../../../models/material.model';


@Component({
  selector: 'app-material-form',
  standalone: true,
  imports: [CommonModule, FormsModule, FeatherModule],
  templateUrl: './material-form.component.html',
})
export class MaterialFormComponent implements OnInit {
  @ViewChild('materialForm') materialForm!: NgForm;
  @Input() material: Material | null = null;
  @Output() submit = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  public formData: any = {
    tipo: 'Papel',
    quantidade: '',
    unidade: 'kg',
    data: new Date().toISOString().split('T')[0],
    valor_economizado: ''
  };

  public tiposMaterial = [
    { value: 'Papel', label: 'Papel' },
    { value: 'Óleo', label: 'Óleo' },
    { value: 'Alimentos', label: 'Alimentos' },
    { value: 'Plástico', label: 'Plástico' },
    { value: 'Metal', label: 'Metal' },
    { value: 'Vidro', label: 'Vidro' }
  ];

  public unidades = [
    { value: 'kg', label: 'kg' },
    { value: 'L', label: 'L' }
  ];

  public submitted = false;
  public canSubmit = false;

  ngOnInit(): void {
    if (this.material) {
      this.formData = {
        tipo: this.material.tipo,
        quantidade: this.material.quantidade.toString(),
        unidade: this.material.unidade,
        data: this.material.data,
        valor_economizado: this.material.valor_economizado?.toString() || ''
      };
    }
  }

  public onSubmit(): void {
    this.submitted = true;
    
    // ✅ VALIDAÇÃO: Verifica se o formulário é válido
    if (this.materialForm.invalid) {
      console.log('❌ Formulário de material inválido, bloqueando envio');
      this.canSubmit = false;
      return;
    }

    this.canSubmit = true;
    
    const dataToSubmit = {
      ...this.formData,
      quantidade: parseFloat(this.formData.quantidade),
      valor_economizado: this.formData.valor_economizado ? 
        parseFloat(this.formData.valor_economizado) : 0
    };
    
    console.log('✅ Formulário de material válido, enviando:', dataToSubmit);
    this.submit.emit(dataToSubmit);
  }

  public onCancel(): void {
    this.cancel.emit();
  }

  // ✅ VALIDAÇÃO: Método para verificar se campo é inválido
  isFieldInvalid(fieldName: string): boolean {
    const field = this.materialForm?.controls[fieldName];
    return !!(field && field.invalid && (field.dirty || this.submitted));
  }
}