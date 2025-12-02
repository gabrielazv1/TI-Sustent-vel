import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Meta } from '../models/meta.model';

@Injectable({
  providedIn: 'root'
})
export class MetaService {
  private mockMetas: Meta[] = [
    {
      id: '1',
      titulo: 'Meta de Papel - Outubro',
      descricao: 'Aumentar reciclagem de papel em 20%',
      tipo_material: 'Papel',
      valor_meta: 1000,
      periodo: 'Mensal',
      data_inicio: '2024-10-01',
      data_fim: '2024-10-31',
      status: 'Ativa',
      progresso_atual: 750,
      porcentagem: 75
    },
    {
      id: '2',
      titulo: 'Redução de Óleo - Trimestral',
      descricao: 'Reduzir descarte inadequado de óleo',
      tipo_material: 'Óleo',
      valor_meta: 500,
      periodo: 'Trimestral',
      data_inicio: '2024-10-01',
      data_fim: '2024-12-31',
      status: 'Ativa',
      progresso_atual: 150,
      porcentagem: 30
    },
    {
      id: '3',
      titulo: 'Meta de Plástico Concluída',
      descricao: 'Reciclagem de plástico no mês',
      tipo_material: 'Plástico',
      valor_meta: 300,
      periodo: 'Mensal',
      data_inicio: '2024-09-01',
      data_fim: '2024-09-30',
      status: 'Concluída',
      progresso_atual: 320,
      porcentagem: 107
    }
  ];

  getMetas(): Observable<Meta[]> {
    console.log('📊 Buscando metas (MOCK)');
    return of(this.mockMetas).pipe(delay(500));
  }

  criarMeta(meta: Partial<Meta>): Observable<Meta> {
    console.log('➕ Criando meta (MOCK):', meta);
    
    if (!meta.titulo?.trim() || 
        !meta.descricao?.trim() || 
        !meta.valor_meta ||
        meta.valor_meta <= 0 ||
        !meta.data_inicio ||
        !meta.data_fim ||
        meta.data_fim <= meta.data_inicio) {
      console.error('❌ Dados inválidos no service, não criando meta');
      throw new Error('Dados da meta são inválidos');
    }
    
    const novaMeta: Meta = {
      ...meta as Meta,
      id: Date.now().toString(),
      created_date: new Date().toISOString(),
      progresso_atual: 0,
      porcentagem: 0
    };
    this.mockMetas.push(novaMeta);
    return of(novaMeta).pipe(delay(300));
  }

  atualizarMeta(id: string, meta: Partial<Meta>): Observable<Meta> {
    console.log('✏️ Atualizando meta (MOCK):', id, meta);
    const index = this.mockMetas.findIndex(m => m.id === id);
    if (index !== -1) {
      this.mockMetas[index] = { ...this.mockMetas[index], ...meta };
      return of(this.mockMetas[index]).pipe(delay(300));
    }
    throw new Error('Meta não encontrada');
  }

  excluirMeta(id: string): Observable<void> {
    console.log('🗑️ Excluindo meta (MOCK):', id);
    this.mockMetas = this.mockMetas.filter(m => m.id !== id);
    return of(void 0).pipe(delay(300));
  }
}