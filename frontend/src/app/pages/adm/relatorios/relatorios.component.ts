import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { FormsModule } from '@angular/forms';
import { RelatoriosService } from '../../../services/relatorios.service';
import { RelatorioData } from '../../../models/relatorio.model';
import { Observable, BehaviorSubject } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';

// Componentes
import { ReportFiltersComponent } from '../../../components/relatorios/report-filters/report-filters.component';
import { PerformanceChartComponent } from '../../../components/relatorios/performance-chart/performance-chart.component';
import { CategoryDistributionComponent } from '../../../components/relatorios/category-distribution/category-distribution.component';
import { RecordsTableComponent } from '../../../components/relatorios/records-table/records-table.component';
import { ExportService } from '../../../services/export.service';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [
    CommonModule,
    FeatherModule,
    FormsModule,
    ReportFiltersComponent,
    PerformanceChartComponent,
    CategoryDistributionComponent,
    RecordsTableComponent
  ],
  templateUrl: './relatorios.component.html',
})
export class RelatoriosComponent implements OnInit {
  
  public relatorioData: RelatorioData | null = null;
  public isLoading: boolean = false;
  public currentFilters: any = {};

  constructor(
    private relatoriosService: RelatoriosService,
    private exportService: ExportService 
  ) {}

  ngOnInit(): void {
    // Define filtros iniciais
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 6);

    this.currentFilters = {
      startDate: this.toISODate(sixMonthsAgo),
      endDate: this.toISODate(today),
      category: 'all',
      comparison: 'previous'
    };

    // Carrega dados iniciais
    this.loadRelatorios();
  }

  /**
   * Carrega dados do relatório
   */
  loadRelatorios(): void {
    this.isLoading = true;
    console.log('📊 Carregando relatórios com filtros:', this.currentFilters);

    this.relatoriosService.getRelatorios(this.currentFilters).subscribe({
      next: (data) => {
        this.relatorioData = data;
        this.isLoading = false;
        console.log('✅ Dados carregados:', data);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar relatórios:', error);
        this.isLoading = false;
        alert('Erro ao carregar relatórios. Por favor, tente novamente.');
      }
    });
  }

  /**
   * Chamado quando filtros são alterados
   */
  onFilterChanged(filters: any): void {
    console.log('🔄 Filtros alterados:', filters);
    this.currentFilters = { ...filters };
    this.loadRelatorios();
  }

  /**
   * Exporta relatório
   */
  onExportClicked(format: 'pdf' | 'csv'): void {
    if (!this.relatorioData) {
      alert('Nenhum dado disponível para exportar. Por favor, aplique os filtros primeiro.');
      return;
    }

    console.log(`📤 Exportando relatório em ${format.toUpperCase()}...`);

    try {
      if (format === 'pdf') {
        this.exportService.exportToPDF(this.relatorioData, this.currentFilters);
      } else if (format === 'csv') {
        this.exportService.exportToCSV(this.relatorioData, this.currentFilters);
      }
      
      console.log(`✅ Exportação ${format.toUpperCase()} iniciada com sucesso!`);
    } catch (error) {
      console.error(`❌ Erro ao exportar ${format.toUpperCase()}:`, error);
      alert(`Erro ao exportar relatório em ${format.toUpperCase()}. Por favor, tente novamente.`);
    }
  }

  /**
   * Calcula volume total
   */
  calculateTotalVolume(): number {
    if (!this.relatorioData) return 0;
    return this.relatorioData.performance.reduce((sum, item) => sum + item.volume, 0);
  }

  /**
   * Calcula economia total
   */
  calculateTotalSavings(): number {
    if (!this.relatorioData) return 0;
    return this.relatorioData.performance.reduce((sum, item) => sum + item.savings, 0);
  }

  /**
   * Calcula CO₂ total evitado
   */
  calculateTotalCO2(): number {
    if (!this.relatorioData) return 0;
    return this.relatorioData.performance.reduce((sum, item) => sum + (item.co2Saved || 0), 0);
  }

  /**
   * Calcula água total preservada
   */
  calculateTotalWater(): number {
    if (!this.relatorioData) return 0;
    return this.relatorioData.performance.reduce((sum, item) => sum + (item.waterSaved || 0), 0);
  }

  /**
   * Helper para converter Date para ISO string
   */
  private toISODate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}