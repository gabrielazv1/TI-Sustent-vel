import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { PerformanceMetric } from '../../../models/relatorio.model';
import { FeatherModule } from 'angular-feather';

interface CustomChartDataset {
  label?: string;
  data: number[];
  type: any;
  yAxisID: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  borderDash?: number[];
  pointRadius?: number;
  pointBackgroundColor?: string;
  unit?: string;
}

@Component({
  selector: 'app-performance-chart',
  standalone: true,
  imports: [CommonModule, NgChartsModule, FeatherModule],
  templateUrl: './performance-chart.component.html',
})
export class PerformanceChartComponent implements OnChanges {
  
  @Input() data: PerformanceMetric[] = [];
  @Input() selectedCategory: string = 'all';

  public chartData: ChartData<'bar' | 'line'> = { datasets: [] };
  public chartOptions: ChartOptions<'bar' | 'line'> = this.getChartOptions();
  public currentMetric: 'volume' | 'co2' | 'water' = 'volume';

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['data'] || changes['selectedCategory']) && this.data) {
      // ✅ Define qual métrica mostrar baseado no filtro
      this.currentMetric = this.determineMetric();
      
      // ✅ Atualiza opções e dados
      this.chartOptions = this.getChartOptions();
      this.chartData = this.formatData(this.data);
      
      console.log(`📊 Performance Chart - Métrica: ${this.currentMetric}, Dados: ${this.data.length} registros`);
    } else {
      this.chartData = { labels: [], datasets: [] };
    }
  }

  /**
   * ✅ DETERMINA QUAL MÉTRICA MOSTRAR
   * 
   * Estratégia inteligente:
   * - CO₂: Mostra CO₂ evitado
   * - Água: Mostra água preservada
   * - Qualquer outro (all, paper, food, etc): Mostra volume reaproveitado
   * 
   * Isso mantém o gráfico sempre relevante e fácil de entender
   */
  private determineMetric(): 'volume' | 'co2' | 'water' {
    switch (this.selectedCategory) {
      case 'co2':
        return 'co2';
      case 'water':
        return 'water';
      default:
        // Para 'all', 'amount' e filtros de material (paper, food, oil, plastic, metal)
        // sempre mostra volume, que é a métrica mais universal
        return 'volume';
    }
  }

  private getChartOptions(): ChartOptions<'bar' | 'line'> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        x: { 
          grid: { display: false },
          ticks: { 
            color: '#6b7280', 
            font: { size: 11 },
            maxRotation: 45,
            minRotation: 0
          },
        },
        yPrimary: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: this.getYAxisTitle(),
            color: this.getPrimaryColor(),
            font: { weight: 'bold', size: 12 }
          },
          grid: { color: '#f0f0f0' },
          ticks: { 
            color: '#6b7280',
            callback: (value) => {
              return new Intl.NumberFormat('pt-BR', { 
                notation: 'compact',
                compactDisplay: 'short'
              }).format(value as number);
            }
          },
          beginAtZero: true
        },
        ySecondary: {
          type: 'linear',
          display: true,
          position: 'right',
          title: {
            display: true,
            text: 'Economia (R$)',
            color: '#f59e0b',
            font: { weight: 'bold', size: 12 }
          },
          grid: { display: false },
          ticks: { 
            color: '#6b7280',
            callback: (value) => {
              return 'R$ ' + new Intl.NumberFormat('pt-BR', { 
                notation: 'compact',
                compactDisplay: 'short'
              }).format(value as number);
            }
          },
          beginAtZero: true
        }
      },
      plugins: {
        legend: { 
          position: 'bottom', 
          labels: { 
            usePointStyle: true,
            padding: 15,
            font: { size: 12 },
            boxWidth: 12,
            boxHeight: 12
          } 
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          padding: 14,
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          bodySpacing: 6,
          callbacks: {
            label: (context: any) => { 
              const dataset = context.dataset as CustomChartDataset;
              const unit = dataset.unit || '';
              const value = new Intl.NumberFormat('pt-BR').format(context.parsed.y);
              return `${dataset.label}: ${value} ${unit}`;
            },
          },
        },
      },
    };
  }

  /**
   * ✅ Retorna o título do eixo Y baseado na métrica atual
   */
  public getYAxisTitle(): string {
    switch (this.currentMetric) {
      case 'co2': return 'CO₂ Evitado (kg)';
      case 'water': return 'Água Preservada (L)';
      default: return 'Volume Reaproveitado (kg)';
    }
  }

  /**
   * ✅ Retorna a cor primária baseada na métrica atual
   */
  public getPrimaryColor(): string {
    switch (this.currentMetric) {
      case 'co2': return '#6366f1'; // Indigo
      case 'water': return '#0ea5e9'; // Sky Blue
      default: return '#059669'; // Emerald
    }
  }

  /**
   * ✅ Retorna os dados primários (barras) baseado na métrica atual
   */
  public getPrimaryData(): number[] {
    switch (this.currentMetric) {
      case 'co2': return this.data.map(item => item.co2Saved || 0);
      case 'water': return this.data.map(item => item.waterSaved || 0);
      default: return this.data.map(item => item.volume);
    }
  }

  /**
   * ✅ Retorna a unidade baseada na métrica atual
   */
  public getPrimaryUnit(): string {
    switch (this.currentMetric) {
      case 'co2': return 'kg CO₂';
      case 'water': return 'L';
      default: return 'kg';
    }
  }

  /**
   * ✅ Retorna o label baseado na métrica atual
   */
  public getPrimaryLabel(): string {
    switch (this.currentMetric) {
      case 'co2': return 'CO₂ Evitado';
      case 'water': return 'Água Preservada';
      default: return 'Volume Reaproveitado';
    }
  }

  /**
   * ✅ Retorna ícone apropriado para a métrica
   */
  public getMetricIcon(): string {
    switch (this.currentMetric) {
      case 'co2': return 'cloud';
      case 'water': return 'droplet';
      default: return 'package';
    }
  }

  /**
   * ✅ Formata os dados do gráfico
   * 
   * Estratégia de visualização:
   * - Sempre mostra 3 séries: Métrica Principal (barras) + Economia (linha) + Meta (linha tracejada)
   * - A métrica principal muda conforme o filtro (volume, CO₂ ou água)
   * - Economia sempre no eixo secundário (R$)
   * - Meta sempre no eixo primário (mesma unidade da métrica principal)
   */
  private formatData(data: PerformanceMetric[]): ChartData<'bar' | 'line'> {
    if (!data || data.length === 0) {
      return { labels: [], datasets: [] };
    }

    const primaryData = this.getPrimaryData();
    const primaryColor = this.getPrimaryColor();
    const primaryUnit = this.getPrimaryUnit();
    const primaryLabel = this.getPrimaryLabel();

    const datasets: CustomChartDataset[] = [
      {
        data: primaryData,
        label: primaryLabel,
        type: 'bar',
        yAxisID: 'yPrimary',
        backgroundColor: primaryColor,
        borderRadius: 8,
        unit: primaryUnit
      },
      {
        data: data.map(item => item.savings),
        label: 'Economia Gerada',
        type: 'line',
        yAxisID: 'ySecondary',
        borderColor: '#f59e0b',
        pointBackgroundColor: '#f59e0b',
        pointRadius: 5,
        borderWidth: 3,
        unit: 'R$'
      },
      {
        data: data.map(item => item.goal),
        label: 'Meta',
        type: 'line',
        yAxisID: 'yPrimary',
        borderColor: '#94a3b8',
        borderDash: [8, 4],
        pointRadius: 0,
        borderWidth: 2,
        unit: primaryUnit
      }
    ];

    return {
      labels: data.map(item => item.date),
      datasets: datasets as any
    };
  }
}