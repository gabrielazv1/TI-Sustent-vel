import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FeatherModule } from 'angular-feather';

@Component({
  selector: 'app-recusar-solicitacao-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FeatherModule
  ],
  templateUrl: './recusar-solicitacao-dialog.component.html'
})
export class RecusarSolicitacaoDialogComponent {
  motivo = '';

  constructor(
    public dialogRef: MatDialogRef<RecusarSolicitacaoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.motivo.trim()) {
      this.dialogRef.close(this.motivo);
    }
  }
}