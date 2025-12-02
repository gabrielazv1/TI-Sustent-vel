export interface PerformanceMetric {
  date: string;          // Data formatada para exibição (ex: "Jan/25")
  fullDate: string;      // Data completa para filtros (ex: "2025-01-01")
  volume: number;        // Volume reaproveitado (kg/L)
  savings: number;       // Economia (R$)
  goal: number;          // Meta
  co2Saved?: number;     // CO₂ evitado (kg)
  waterSaved?: number;   // Água preservada (L)
}

export interface CategoryMetric {
  category: string;
  value: number;         // Porcentagem ou valor base
  amount: number;        // Valor financeiro
  co2Saved?: number;     // CO₂ evitado por categoria
  waterSaved?: number;   // Água preservada por categoria
}

export interface RecordDetail {
  date: string;
  material: string;
  quantity: number;
  unit: string;
  savings: number;
  co2Saved?: number;
  waterSaved?: number;
}

export interface RelatorioData {
  performance: PerformanceMetric[];
  categories: CategoryMetric[];
  records: RecordDetail[];
  filters: any;
}