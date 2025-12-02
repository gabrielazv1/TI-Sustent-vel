import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout-publico',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './layout-publico.component.html',
})
export class LayoutPublicoComponent {}