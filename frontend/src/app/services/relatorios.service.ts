import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { RelatorioData, PerformanceMetric, CategoryMetric, RecordDetail } from '../models/relatorio.model';

@Injectable({
  providedIn: 'root'
})
export class RelatoriosService {

  /**
   * Busca dados de relatório com filtros aplicados
   */
  getRelatorios(filters: any): Observable<RelatorioData> {
    console.log('📊 Service - Filtros recebidos:', filters);
    
    // Primeiro obtém os dados de performance (já filtrados)
    const performanceData = this.getMockPerformanceData(filters);
    
    // Depois gera categorias e registros baseados nos dados de performance
    const categoriesData = this.getMockCategoriesData(filters, performanceData);
    const recordsData = this.getMockRecordsData(filters, performanceData);

    const mockData: RelatorioData = {
      performance: performanceData,
      categories: categoriesData,
      records: recordsData,
      filters: filters
    };

    console.log('📈 Dados gerados:', {
      performanceTotal: performanceData.reduce((sum, item) => sum + item.savings, 0),
      categoriesTotal: categoriesData.reduce((sum, item) => sum + item.amount, 0),
      recordsTotal: recordsData.reduce((sum, item) => sum + item.savings, 0)
    });

    return of(mockData);
  }

  /**
   * Dados completos de performance (12 meses)
   */
  private getFullPerformanceData(): PerformanceMetric[] {
    return [
      { date: 'Jan/25', fullDate: '2025-01-01', volume: 1200, savings: 3500, goal: 1500, co2Saved: 850, waterSaved: 24000 },
      { date: 'Fev/25', fullDate: '2025-02-01', volume: 1350, savings: 3900, goal: 1500, co2Saved: 920, waterSaved: 26500 },
      { date: 'Mar/25', fullDate: '2025-03-01', volume: 1580, savings: 4200, goal: 1500, co2Saved: 1050, waterSaved: 30200 },
      { date: 'Abr/25', fullDate: '2025-04-01', volume: 1420, savings: 4100, goal: 1500, co2Saved: 980, waterSaved: 28800 },
      { date: 'Mai/25', fullDate: '2025-05-01', volume: 1650, savings: 4500, goal: 1500, co2Saved: 1120, waterSaved: 32500 },
      { date: 'Jun/25', fullDate: '2025-06-01', volume: 1780, savings: 4800, goal: 1500, co2Saved: 1280, waterSaved: 35600 },
      { date: 'Jul/25', fullDate: '2025-07-01', volume: 1620, savings: 4600, goal: 1500, co2Saved: 1150, waterSaved: 33400 },
      { date: 'Ago/25', fullDate: '2025-08-01', volume: 1710, savings: 4750, goal: 1500, co2Saved: 1220, waterSaved: 34800 },
      { date: 'Set/25', fullDate: '2025-09-01', volume: 1850, savings: 5100, goal: 1500, co2Saved: 1340, waterSaved: 37200 },
      { date: 'Out/25', fullDate: '2025-10-01', volume: 1920, savings: 5300, goal: 1500, co2Saved: 1410, waterSaved: 38600 },
      { date: 'Nov/25', fullDate: '2025-11-01', volume: 2050, savings: 5600, goal: 1500, co2Saved: 1520, waterSaved: 41000 },
      { date: 'Dez/24', fullDate: '2024-12-01', volume: 1100, savings: 3200, goal: 1500, co2Saved: 780, waterSaved: 22000 }
    ];
  }

  /**
   * Filtra dados de performance por data e categoria
   */
  private getMockPerformanceData(filters: any): PerformanceMetric[] {
    let data = this.getFullPerformanceData();
    
    // FILTRO POR DATA (seleção manual)
    if (filters.startDate && filters.endDate) {
      const startDate = new Date(filters.startDate + 'T00:00:00');
      const endDate = new Date(filters.endDate + 'T23:59:59');
      
      data = data.filter(item => {
        const itemDate = new Date(item.fullDate + 'T00:00:00');
        return itemDate >= startDate && itemDate <= endDate;
      });
      
      console.log(`📅 Filtrado por data manual: ${data.length} registros entre ${filters.startDate} e ${filters.endDate}`);
    }

    // FILTRO POR PERÍODO PREDEFINIDO
    if (filters.period && filters.period !== 'custom') {
      const now = new Date();
      let cutoffDate = new Date();
      
      switch (filters.period) {
        case 'week':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          cutoffDate.setMonth(now.getMonth() - 3);
          break;
        case 'semester':
          cutoffDate.setMonth(now.getMonth() - 6);
          break;
        case 'year':
          cutoffDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      
      data = data.filter(item => new Date(item.fullDate) >= cutoffDate);
      console.log(`📅 Filtrado por período (${filters.period}): ${data.length} registros`);
    }

    // FILTRO POR CATEGORIA (ajusta proporcionalmente)
    const category = filters.category || 'all';
    
    if (category !== 'all' && category !== 'co2' && category !== 'water' && category !== 'amount') {
      const categoryFactors: { [key: string]: number } = {
        'paper': 0.30,
        'food': 0.25,
        'oil': 0.20,
        'plastic': 0.15,
        'metal': 0.10
      };
      
      const factor = categoryFactors[category] || 0.3;
      
      data = data.map(item => ({
        ...item,
        volume: Math.round(item.volume * factor),
        savings: Math.round(item.savings * factor),
        co2Saved: Math.round((item.co2Saved || 0) * factor),
        waterSaved: Math.round((item.waterSaved || 0) * factor),
        goal: Math.round(item.goal * factor)
      }));
      
      console.log(`🎯 Filtrado por categoria (${category}): Aplicado fator ${factor}`);
    }

    // Ordena por data
    data.sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());

    return data;
  }

  /**
   * Dados de Categorias baseados nos dados de performance
   */
  private getMockCategoriesData(filters: any, performanceData: PerformanceMetric[]): CategoryMetric[] {
    // Calcula totais baseados na performance
    const totalVolume = performanceData.reduce((sum, item) => sum + item.volume, 0);
    const totalSavings = performanceData.reduce((sum, item) => sum + item.savings, 0);
    const totalCO2 = performanceData.reduce((sum, item) => sum + (item.co2Saved || 0), 0);
    const totalWater = performanceData.reduce((sum, item) => sum + (item.waterSaved || 0), 0);

    console.log('📈 Totais calculados da performance:', { totalSavings, totalCO2, totalWater });

    // Distribuição proporcional entre categorias
    const distribution = {
      'paper': { value: 30, factor: 0.30 },
      'food': { value: 25, factor: 0.25 },
      'oil': { value: 20, factor: 0.20 },
      'plastic': { value: 15, factor: 0.15 },
      'metal': { value: 10, factor: 0.10 }
    };

    const baseData: CategoryMetric[] = Object.entries(distribution).map(([category, config]) => ({
      category: category as any,
      value: config.value,
      amount: Math.round(totalSavings * config.factor),
      co2Saved: Math.round(totalCO2 * config.factor),
      waterSaved: Math.round(totalWater * config.factor)
    }));

    const category = filters.category || 'all';

    // Se for uma categoria específica de material, retorna apenas ela
    if (category !== 'all' && category !== 'co2' && category !== 'water' && category !== 'amount') {
      const filtered = baseData.filter(item => item.category === category);
      console.log(`🎯 Categoria filtrada (${category}):`, filtered);
      return filtered.length > 0 ? filtered : baseData;
    }

    console.log('📊 Dados de categorias gerados:', baseData);
    return baseData;
  }

  /**
   * Dados de Registros baseados nos dados de performance (CONSISTENTES)
   */
  private getMockRecordsData(filters: any, performanceData: PerformanceMetric[]): RecordDetail[] {
    // Se temos performance data, gerar registros coerentes
    if (performanceData && performanceData.length > 0) {
      return this.generateCoherentRecords(filters, performanceData);
    }
    
    // Fallback para dados mock originais
    return this.getFallbackRecords(filters);
  }

  /**
   * Gera registros coerentes com os dados de performance
   */
  private generateCoherentRecords(filters: any, performanceData: PerformanceMetric[]): RecordDetail[] {
    const records: RecordDetail[] = [];
    
    // Configuração de distribuição por material
    const materialDistribution = {
      'Papel': { factor: 0.30, unit: 'kg' },
      'Alimentos': { factor: 0.25, unit: 'kg' },
      'Óleo': { factor: 0.20, unit: 'L' },
      'Plástico': { factor: 0.15, unit: 'kg' },
      'Metal': { factor: 0.10, unit: 'kg' }
    };

    // Para cada mês na performance, cria registros diários
    performanceData.forEach(monthData => {
      const monthDate = new Date(monthData.fullDate);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      
      console.log(`📅 Gerando registros para ${monthData.date}:`, monthData);

      Object.entries(materialDistribution).forEach(([material, config]) => {
        // Calcula valores mensais para este material
        const monthlySavings = Math.round(monthData.savings * config.factor);
        const monthlyVolume = Math.round(monthData.volume * config.factor);

        // Cria 2-3 registros por mês para este material
        const recordsCount = this.getRandomInt(2, 4); // 2 a 3 registros
        const baseDay = 5; // Começa no dia 5
        
        for (let i = 0; i < recordsCount; i++) {
          const day = baseDay + (i * 10); // Dias 5, 15, 25
          if (day > 28) continue; // Não criar dias inválidos
          
          const recordDate = new Date(year, month, day);
          
          // Distribui os valores mensais entre os registros
          const recordSavings = Math.round(monthlySavings / recordsCount);
          const recordVolume = Math.round(monthlyVolume / recordsCount);

          records.push({
            date: recordDate.toISOString().split('T')[0],
            material: material,
            quantity: recordVolume,
            unit: config.unit,
            savings: recordSavings,
          });
        }
      });
    });

    // Aplica filtro de categoria se necessário
    const filteredRecords = this.applyCategoryFilter(records, filters.category);
    
    console.log(`📋 Registros gerados: ${filteredRecords.length} (filtro: ${filters.category})`);
    console.log('💰 Total dos registros:', filteredRecords.reduce((sum, item) => sum + item.savings, 0));
    
    return filteredRecords;
  }

  /**
   * Aplica filtro de categoria nos registros
   */
  private applyCategoryFilter(records: RecordDetail[], category: string): RecordDetail[] {
    if (category === 'all' || category === 'co2' || category === 'water' || category === 'amount') {
      return records;
    }

    const materialMap: { [key: string]: string } = {
      'paper': 'Papel',
      'food': 'Alimentos', 
      'oil': 'Óleo',
      'plastic': 'Plástico',
      'metal': 'Metal'
    };
    
    const materialName = materialMap[category];
    const filtered = materialName ? records.filter(item => item.material === materialName) : records;
    
    console.log(`🎯 Aplicando filtro de categoria: ${category} -> ${materialName}, registros: ${filtered.length}`);
    return filtered;
  }

  /**
   * Fallback para dados mock originais (caso não tenha performance data)
   */
  private getFallbackRecords(filters: any): RecordDetail[] {
    const baseData: RecordDetail[] = [
      { date: '2025-01-15', material: 'Papel', quantity: 150, unit: 'kg', savings: 450, co2Saved: 120, waterSaved: 3200 },
      { date: '2025-01-14', material: 'Alimentos', quantity: 200, unit: 'kg', savings: 300, co2Saved: 85, waterSaved: 2500 },
      { date: '2025-01-13', material: 'Óleo', quantity: 80, unit: 'L', savings: 280, co2Saved: 95, waterSaved: 2800 },
      { date: '2025-01-12', material: 'Plástico', quantity: 120, unit: 'kg', savings: 180, co2Saved: 45, waterSaved: 1200 },
      { date: '2025-01-11', material: 'Metal', quantity: 60, unit: 'kg', savings: 220, co2Saved: 75, waterSaved: 2100 }
    ];

    return this.applyCategoryFilter(baseData, filters.category);
  }

  /**
   * Helper para número aleatório
   */
  private getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  /**
   * Exporta relatório
   */
  exportRelatorio(format: 'pdf' | 'excel' | 'csv', filters: any): Observable<Blob> {
    console.log(`📥 Exportando relatório em ${format}`, filters);
    
    const mockBlob = new Blob(['Mock report data'], { type: 'text/plain' });
    return of(mockBlob);
  }
}