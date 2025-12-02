import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { SolicitacaoPontos } from '../models/solicitacao-pontos.model';

@Injectable({
  providedIn: 'root'
})
export class SolicitacoesService {
  
  // Dados mock de solicitações
  private solicitacoesMock: SolicitacaoPontos[] = [
    {
      id: '1',
      cliente_id: '1',
      cliente_nome: 'João Vitor',
      pontos_solicitados: 150,
      numero_comanda: '1234',
      descricao: 'Sobra de alimentos do almoço - arroz, feijão e salada',
      status: 'Pendente',
      data_solicitacao: '2024-01-15'
    },
    {
      id: '2',
      cliente_id: '2',
      cliente_nome: 'Juana Wang',
      pontos_solicitados: 200,
      numero_comanda: '1235',
      descricao: 'Sobras do jantar - massa e legumes',
      status: 'Pendente',
      data_solicitacao: '2024-01-15'
    },
    {
      id: '3',
      cliente_id: '3',
      cliente_nome: 'Pedro Oliveira',
      pontos_solicitados: 180,
      numero_comanda: '1236',
      descricao: 'Aproveitamento integral - cascas e talos',
      status: 'Aprovada',
      data_solicitacao: '2024-01-14',
      data_resposta: '2024-01-14'
    },
    {
      id: '4',
      cliente_id: '4',
      cliente_nome: 'Laura Gabrich',
      pontos_solicitados: 120,
      numero_comanda: '1237',
      descricao: 'Sobras de pão e frios',
      status: 'Recusada',
      data_solicitacao: '2024-01-13',
      data_resposta: '2024-01-13',
      motivo_recusa: 'Quantidade insuficiente para pontuação'
    }
  ];

  getSolicitacoes(): Observable<SolicitacaoPontos[]> {
    return of(this.solicitacoesMock).pipe(delay(500));
  }

  aprovarSolicitacao(solicitacaoId: string): Observable<boolean> {
    const solicitacao = this.solicitacoesMock.find(s => s.id === solicitacaoId);
    if (solicitacao) {
      solicitacao.status = 'Aprovada';
      solicitacao.data_resposta = new Date().toISOString().split('T')[0];
    }
    return of(true).pipe(delay(300));
  }

  recusarSolicitacao(solicitacaoId: string, motivo: string): Observable<boolean> {
    const solicitacao = this.solicitacoesMock.find(s => s.id === solicitacaoId);
    if (solicitacao) {
      solicitacao.status = 'Recusada';
      solicitacao.data_resposta = new Date().toISOString().split('T')[0];
      solicitacao.motivo_recusa = motivo;
    }
    return of(true).pipe(delay(300));
  }

  getMinhasSolicitacoes(): Observable<SolicitacaoPontos[]> {
    // Mock: cliente com ID '1'
    const minhasSolicitacoes = this.solicitacoesMock.filter(s => s.cliente_id === '1');
    return of(minhasSolicitacoes).pipe(delay(500));
  }

  criarSolicitacao(data: Omit<SolicitacaoPontos, 'id'>): Observable<SolicitacaoPontos> {
    const novaSolicitacao: SolicitacaoPontos = {
      ...data,
      id: Date.now().toString()
    };
    this.solicitacoesMock.unshift(novaSolicitacao);
    return of(novaSolicitacao).pipe(delay(300));
  }
}