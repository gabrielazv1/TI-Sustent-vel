import { Component, Input, Output, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { FeatherModule } from 'angular-feather';
import { Recompensa } from '../../../../services/recompensas.service';


@Component({
  selector: 'app-recompensa-form',
  standalone: true,
  imports: [CommonModule, FormsModule, FeatherModule],
  templateUrl: './recompensa-form.component.html',
})
export class RecompensaFormComponent implements OnInit {
  @ViewChild('recompensaForm') recompensaForm!: NgForm;
  @Input() recompensa: Recompensa | null = null;
  @Output() submit = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  public formData: any = {
    nome: "",
    descricao: "",
    pontos_necessarios: "",
    categoria: "Desconto",
    estoque: "",
    status: "Ativa",
    validade_dias: 30
  };

  public categorias = ['Desconto', 'Brinde', 'Voucher', 'Experiência'];
  public statusOptions = ['Ativa', 'Inativa', 'Esgotada'];
  public submitted = false;
  public canSubmit = false;

  ngOnInit(): void {
    if (this.recompensa) {
      this.formData = { 
        ...this.recompensa,
        pontos_necessarios: this.recompensa.pontos_necessarios.toString(),
        estoque: this.recompensa.estoque.toString()
      };
    }
  }

  public onSubmit(): void {
    this.submitted = true;
    
    // Verifica se o formulário é válido
    if (this.recompensaForm.invalid) {
      console.log('❌ Formulário inválido, bloqueando envio');
      this.canSubmit = false;
      return;
    }

    this.canSubmit = true;
    
    const dataToSubmit = {
      ...this.formData,
      pontos_necessarios: parseFloat(this.formData.pontos_necessarios),
      estoque: parseFloat(this.formData.estoque),
      validade_dias: parseFloat(this.formData.validade_dias)
    };
    
    console.log('Formulário válido, enviando:', dataToSubmit);
    this.submit.emit(dataToSubmit);
  }

  public onCancel(): void {
    this.cancel.emit();
  }

  // Método para verificar se campo é inválido
  isFieldInvalid(fieldName: string): boolean {
    const field = this.recompensaForm?.controls[fieldName];
    return !!(field && field.invalid && (field.dirty || this.submitted));
  }

  // Validação manual extra para garantir
  private validateForm(): boolean {
    return this.formData.nome?.trim().length >= 2 &&
           this.formData.descricao?.trim().length >= 10 &&
           this.formData.pontos_necessarios > 0 &&
           this.formData.estoque >= 0 &&
           this.formData.validade_dias >= 1;
  }
}