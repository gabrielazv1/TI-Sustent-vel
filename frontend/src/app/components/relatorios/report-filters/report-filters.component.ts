import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { FormsModule } from '@angular/forms';

interface FiltersState {
  dateFrom: string;      
  dateTo: string;     
  category: string;
  comparison: string;
  preset: string;
}

@Component({
  selector: 'app-report-filters',
  standalone: true,
  imports: [CommonModule, FeatherModule, FormsModule],
  templateUrl: './report-filters.component.html',
})
export class ReportFiltersComponent implements OnInit {
  
  @Input() initialFilters: any;
  @Output() filterChanged = new EventEmitter<any>();
  @Output() exportClicked = new EventEmitter<'pdf' | 'csv'>();

  public filters!: FiltersState;
  public isPopoverOpen: boolean = false;

  public categories = [
    { value: "all", label: "Todos os Materiais" },
    { value: "oil", label: "Óleo" },
    { value: "paper", label: "Papel" },
    { value: "food", label: "Alimentos" },
    { value: "plastic", label: "Plástico" },
    { value: "metal", label: "Metal" },
    { value: "co2", label: "CO₂ Evitado" },
    { value: "water", label: "Água Preservada" },
  ];
  
  public comparisons = [
    { value: "previous", label: "Período Anterior" },
    { value: "goal", label: "Meta Definida" },
  ];

  ngOnInit() {
    const today = new Date();
    const defaultFrom = new Date();
    defaultFrom.setMonth(today.getMonth() - 6);

    this.filters = {
      dateFrom: this.initialFilters?.dateFrom || this.toISODate(defaultFrom),
      dateTo: this.initialFilters?.dateTo || this.toISODate(today),
      category: this.initialFilters?.category || 'all',
      comparison: this.initialFilters?.comparison || 'previous',
      preset: '',
    };
    
    console.log('🎯 ReportFilters - Filtros iniciais:', this.filters);
  }

  private toISODate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  handlePresetPeriod(preset: string): void {
    const today = new Date();
    let from = new Date();
    
    switch(preset) {
      case "30days":
        from.setDate(today.getDate() - 30);
        break;
      case "thisMonth":
        from = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case "6months":
        from.setMonth(today.getMonth() - 6);
        break;
      default:
        return;
    }
    
    this.filters.dateFrom = this.toISODate(from);
    this.filters.dateTo = this.toISODate(today);
    this.filters.preset = preset;
    
    console.log('📅 Preset aplicado:', preset, {
      from: this.filters.dateFrom,
      to: this.filters.dateTo
    });
    
    this.isPopoverOpen = false;
    this.applyFilters();
  }

  /**
   * Aplica filtros e emite evento
   */
  applyFilters(): void {
    if (!this.filters.dateFrom || !this.filters.dateTo) {
      console.warn('⚠️ Datas não preenchidas completamente');
      return;
    }

    const fromDate = new Date(this.filters.dateFrom);
    const toDate = new Date(this.filters.dateTo);
    
    if (fromDate > toDate) {
      console.warn('⚠️ Data inicial não pode ser maior que data final');
      alert('A data inicial não pode ser maior que a data final!');
      return;
    }

    console.log('🚀 ReportFilters - Aplicando filtros:', {
      dateFrom: this.filters.dateFrom,
      dateTo: this.filters.dateTo,
      category: this.filters.category,
      comparison: this.filters.comparison,
    });

    this.filterChanged.emit({ 
      startDate: this.filters.dateFrom, 
      endDate: this.filters.dateTo, 
      category: this.filters.category,
      comparison: this.filters.comparison,
    });
  }

  /**
   * Chamado quando select é alterado
   */
  onSelectChange(): void {
    console.log('🔄 ReportFilters - Select alterado:', this.filters.category);
    this.applyFilters();
  }

  /**
   * Chamado quando data manual é alterada
   */
  onDateChange(): void {
    // Limpa o preset quando usuário seleciona data manual
    this.filters.preset = '';
    console.log('📅 Data manual alterada:', {
      from: this.filters.dateFrom,
      to: this.filters.dateTo
    });
  }

  /**
   * Exporta relatório
   */
  exportReport(format: 'pdf' | 'csv'): void {
    console.log('📤 ReportFilters - Exportando:', format);
    this.exportClicked.emit(format);
  }

  /**
   * Formata data para exibição (DD/MM/YYYY)
   */
  formatDate(dateString: string): string {
    if (!dateString) return 'Selecione o período';
    
    const date = new Date(dateString + 'T00:00:00'); 
    return date.toLocaleDateString('pt-BR');
  }
}