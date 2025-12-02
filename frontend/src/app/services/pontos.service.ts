import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Transacao } from '../models/transacao.model';

@Injectable({
  providedIn: 'root'
})
export class PontosService {
  
  // Dados mock de transações
  private transacoesMock: Transacao[] = [
    {
      id: '1',
      tipo: 'Acúmulo',
      pontos: 150,
      descricao: 'Não desperdício - Comanda #1234',
      data: '2024-01-15',
      cliente_id: '1',
      cliente_nome: 'João Vitor'
    },
    {
      id: '2',
      tipo: 'Acúmulo',
      pontos: 200,
      descricao: 'Não desperdício - Comanda #1235',
      data: '2024-01-14',
      cliente_id: '2',
      cliente_nome: 'Juana Wang'
    },
    {
      id: '3',
      tipo: 'Resgate',
      pontos: 100,
      descricao: 'Resgate de brinde - Copo térmico',
      data: '2024-01-13',
      cliente_id: '1',
      cliente_nome: 'João Vitor'
    },
    {
      id: '4',
      tipo: 'Acúmulo',
      pontos: 180,
      descricao: 'Não desperdício - Comanda #1236',
      data: '2024-01-12',
      cliente_id: '3',
      cliente_nome: 'Pedro Oliveira'
    }
  ];

  getTransacoes(): Observable<Transacao[]> {
    // Simula delay de API
    return of(this.transacoesMock).pipe(delay(500));
  }

  // Método vazio para futuro backend
  criarTransacao(transacao: Omit<Transacao, 'id'>): Observable<Transacao> {
    const novaTransacao: Transacao = {
      ...transacao,
      id: Date.now().toString()
    };
    this.transacoesMock.unshift(novaTransacao);
    return of(novaTransacao).pipe(delay(300));
  }

    // pontos.service.ts
 getTransacoesPorCliente(clienteId: string): Observable<Transacao[]> {
    const transacoesCliente = this.transacoesMock.filter(t => t.cliente_id === clienteId);
    return of(transacoesCliente).pipe(delay(500));
    }
}