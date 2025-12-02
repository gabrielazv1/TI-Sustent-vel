import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../sidebar/sidebar.component'; // Importa a Sidebar

@Component({
  selector: 'app-layout-admin',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent], 
  templateUrl: './layout-admin.component.html',
})
export class LayoutAdminComponent {}