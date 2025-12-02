import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface IndicadoresPublicos {
  totalReaproveitado: number;
  totalEconomizado: number;
  clientesAtivos: number;
  totalPontos: number;
  materiais: MaterialMetric[];
  impactos: ImpactoAmbiental;
}

export interface MaterialMetric {
  nome: string;
  quantidade: number;
  porcentagem: number;
  categoria: string;
}

export interface ImpactoAmbiental {
  arvoresPreservadas: number;
  aguaEconomizada: number;
  co2Evitado: number;
}

@Injectable({
  providedIn: 'root'
})
export class IndicadoresService {

  /**
   * ✅ Busca indicadores públicos (mock preparado para backend)
   */
  getIndicadoresPublicos(): Observable<IndicadoresPublicos> {
    console.log('📊 Buscando indicadores públicos...');
    
    // Gera dados mock consistentes
    const mockData = this.generateMockIndicadores();
    
    return of(mockData);
  }

  /**
   * ✅ Gera dados mock consistentes (estrutura igual ao backend futuro)
   */
  private generateMockIndicadores(): IndicadoresPublicos {
    // Valores base para cálculos consistentes
    const baseTotalReaproveitado = 2150.5;
    const baseTotalEconomizado = 5845.00;
    const baseClientesAtivos = 45;
    const baseTotalPontos = 35000;

    // Distribuição de materiais (percentuais consistentes)
    const distribuicaoMateriais = [
      { nome: 'Papel', categoria: 'paper', percentual: 0.58 },
      { nome: 'Óleo de Cozinha', categoria: 'oil', percentual: 0.20 },
      { nome: 'Alimentos (Reaprov.)', categoria: 'food', percentual: 0.14 },
      { nome: 'Plástico', categoria: 'plastic', percentual: 0.05 },
      { nome: 'Metal', categoria: 'metal', percentual: 0.03 }
    ];

    // Calcula quantidades baseadas no total
    const materiais: MaterialMetric[] = distribuicaoMateriais.map(item => {
      const quantidade = baseTotalReaproveitado * item.percentual;
      const porcentagem = item.percentual * 100;
      
      return {
        nome: item.nome,
        quantidade: this.arredondar(quantidade, 1),
        porcentagem: this.arredondar(porcentagem, 1),
        categoria: item.categoria
      };
    });

    // Calcula impactos ambientais
    const impactos: ImpactoAmbiental = {
      arvoresPreservadas: this.arredondar(baseTotalReaproveitado * 0.02, 1),
      aguaEconomizada: this.arredondar(baseTotalReaproveitado * 50, 0),
      co2Evitado: this.arredondar(baseTotalReaproveitado * 0.8, 1)
    };

    const mockData: IndicadoresPublicos = {
      totalReaproveitado: baseTotalReaproveitado,
      totalEconomizado: baseTotalEconomizado,
      clientesAtivos: baseClientesAtivos,
      totalPontos: baseTotalPontos,
      materiais: materiais,
      impactos: impactos
    };

    console.log('📈 Indicadores mock gerados:', mockData);
    return mockData;
  }

  /**
   * ✅ Helper para arredondamento
   */
  private arredondar(valor: number, casasDecimais: number): number {
    const fator = Math.pow(10, casasDecimais);
    return Math.round(valor * fator) / fator;
  }

  /**
   * ✅ Método para buscar dados do backend (futuro)
   */
  getIndicadoresFromBackend(): Observable<IndicadoresPublicos> {
    // TODO: Implementar chamada real para o backend
    // return this.http.get<IndicadoresPublicos>('/api/indicadores/publicos');
    
    // Por enquanto, usa o mock
    console.log('🚀 Chamando backend (mock)...');
    return this.getIndicadoresPublicos();
  }

  /**
   * ✅ Método para ambiente de desenvolvimento (mock habilitado)
   */
  getIndicadores(useMock: boolean = true): Observable<IndicadoresPublicos> {
    if (useMock) {
      return this.getIndicadoresPublicos();
    } else {
      return this.getIndicadoresFromBackend();
    }
  }
}