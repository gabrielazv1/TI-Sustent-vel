import { Component, Input, OnChanges, SimpleChanges, LOCALE_ID } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { CategoryMetric } from '../../../models/relatorio.model';
import { FeatherModule } from 'angular-feather';

registerLocaleData(localePt);

const CATEGORY_NAMES: { [key: string]: string } = {
  oil: "Óleo",
  paper: "Papel", 
  food: "Alimentos",
  plastic: "Plástico",
  metal: "Metal",
  co2: "CO₂ Evitado",
  water: "Água Preservada",
  others: "Outros"
};

const CATEGORY_COLORS: { [key: string]: string } = {
  oil: "#f59e0b",
  paper: "#3b82f6",
  food: "#10b981", 
  plastic: "#ef4444",
  metal: "#8b5cf6",
  co2: "#6366f1",
  water: "#0ea5e9",
  others: "#6b7280"
};

interface ChartSeries {
  category: string;
  value: number;
  amount: number;
  co2Saved: number;
  waterSaved: number;
  name: string;
}

@Component({
  selector: 'app-category-distribution',
  standalone: true,
  imports: [CommonModule, NgChartsModule, FeatherModule],
  providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }],
  templateUrl: './category-distribution.component.html',
})
export class CategoryDistributionComponent implements OnChanges {
  
  @Input() data: CategoryMetric[] = [];
  @Input() selectedCategory: string = 'all'; // ✅ RECEBE O FILTRO
  
  public chartData: ChartSeries[] = [];
  public pieChartData!: ChartData<'doughnut'>;
  public pieChartOptions: ChartOptions<'doughnut'> = this.getChartOptions();

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['data'] || changes['selectedCategory']) && this.data) {
      this.chartData = this.data.map(item => ({
        category: item.category,
        value: item.value,
        amount: item.amount,
        co2Saved: item.co2Saved || 0,
        waterSaved: item.waterSaved || 0,
        name: CATEGORY_NAMES[item.category] || item.category,
      })); 
      
      this.pieChartData = this.formatChartData(this.chartData);
      this.pieChartOptions = this.getChartOptions(); // ✅ Atualiza opções quando muda
    } else {
      this.chartData = [];
      this.pieChartData = { labels: [], datasets: [] };
    }
  }

  public getFilteredData(): ChartSeries[] {
    if (this.selectedCategory !== 'all' && 
        this.selectedCategory !== 'co2' && 
        this.selectedCategory !== 'water' &&
        this.selectedCategory !== 'amount') {
      return this.chartData.filter(item => item.category === this.selectedCategory);
    }
    return this.chartData;
  }
  
  private formatChartData(data: ChartSeries[]): ChartData<'doughnut'> {
    const filteredData = this.getFilteredData();
    const labels = filteredData.map(item => item.name);
    const values = filteredData.map(item => this.getValueByMetric(item));
    const colors = filteredData.map(item => CATEGORY_COLORS[item.category] || CATEGORY_COLORS['others']);

    return {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: colors,
        hoverBackgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };
  }

  private getValueByMetric(item: ChartSeries): number {
    switch (this.selectedCategory) {
      case 'co2': return item.co2Saved;      
      case 'water': return item.waterSaved;  
      case 'amount': return item.amount;     
      default: return item.amount;          
    }
  }

  private getChartOptions(): ChartOptions<'doughnut'> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context: any) => { 
              const unit = this.getUnitLabel();
              return `${context.label}: ${context.formattedValue}${unit}`;
            },
          },
        }
      }
    };
  }

  // RETORNA UNIDADE CONFORME MÉTRICA
  private getUnitLabel(): string {
    switch (this.selectedCategory) {
      case 'co2': return ' kg CO₂';
      case 'water': return ' L';
      default: return '';
    }
  }
  
  public getCategoryColor(categoryKey: string): string {
    return CATEGORY_COLORS[categoryKey] || CATEGORY_COLORS['others'];
  }

  // TÍTULO DA SEÇÃO
  public getSectionTitle(): string {
    switch (this.selectedCategory) {
      case 'co2': return 'Emissões de CO₂ Evitadas';
      case 'water': return 'Água Preservada';
      default: return 'Detalhes Financeiros';
    }
  }

  // ÍCONE DA SEÇÃO
  public getSectionIcon(): string {
    switch (this.selectedCategory) {
      case 'co2': return 'cloud';
      case 'water': return 'droplet';
      default: return 'credit-card';
    }
  }

  // FORMATAR VALOR INDIVIDUAL
  public formatValue(item: ChartSeries): string {
    switch (this.selectedCategory) {
      case 'co2':
        return `${item.co2Saved.toLocaleString('pt-BR')} kg CO₂`;
      case 'water':
        return `${item.waterSaved.toLocaleString('pt-BR')} L`;
      default:
        return item.amount.toLocaleString('pt-BR', { 
          style: 'currency', 
          currency: 'BRL', 
          maximumFractionDigits: 0 
        });
    }
  }

  // CALCULA TOTAL CONFORME MÉTRICA
  public getTotalValue(): string {
    const dataToCalculate = this.getFilteredData();
    const total = dataToCalculate.reduce((sum, item) => {
      switch (this.selectedCategory) {
        case 'co2': return sum + item.co2Saved;
        case 'water': return sum + item.waterSaved;
        default: return sum + item.amount;
      }
    }, 0);

    switch (this.selectedCategory) {
      case 'co2':
        return `${total.toLocaleString('pt-BR')} kg CO₂`;
      case 'water':
        return `${total.toLocaleString('pt-BR')} L`;
      default:
        return total.toLocaleString('pt-BR', { 
          style: 'currency', 
          currency: 'BRL', 
          maximumFractionDigits: 0 
        });
    }
  }

  // LABEL DO TOTAL
  public getTotalLabel(): string {
    switch (this.selectedCategory) {
      case 'co2': return 'Total CO₂ Evitado';
      case 'water': return 'Total Água Preservada';
      default: return 'Total Geral';
    }
  }
}