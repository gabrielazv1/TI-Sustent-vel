import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, FeatherModule],
  templateUrl: './modal.component.html'
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Output() closed = new EventEmitter<void>();

  get modalSizeClass() {
    const sizes = {
      sm: 'max-w-md',
      md: 'max-w-2xl', 
      lg: 'max-w-4xl',
      xl: 'max-w-6xl'
    };
    return sizes[this.size];
  }

  onClose() {
    this.closed.emit();
  }
}