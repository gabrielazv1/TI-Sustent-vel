import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface Recompensa {
  id: string;
  nome: string;
  descricao: string;
  pontos_necessarios: number;
  categoria: string;
  estoque: number;
  status: 'Ativa' | 'Inativa' | 'Esgotada';
  validade_dias: number;
  created_date?: string;
}

export interface Voucher {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  recompensa_id: string;
  recompensa_nome: string;
  codigo: string;
  pontos_utilizados: number;
  data_resgate: string;
  data_validade: string;
  status: 'Ativo' | 'Utilizado' | 'Expirado';
}

export interface Cliente {
  id: string;
  email: string;
  nome: string;
  pontos_atuais: number;
  total_pontos: number;
}

export interface ResgateData {
  recompensa: Recompensa;
  cliente: Cliente;
  usuario?: any;
}

@Injectable({
  providedIn: 'root'
})
export class RecompensasService {
  // Array mock para gerenciar estado
  private mockRecompensas: Recompensa[] = [
    {
      id: 'rec-001',
      nome: 'Café Grátis',
      descricao: 'Um café especial grátis em qualquer unidade',
      pontos_necessarios: 100,
      categoria: 'Brinde',
      estoque: 50,
      status: 'Ativa',
      validade_dias: 30,
      created_date: '2024-01-15T10:00:00Z'
    },
    {
      id: 'rec-002',
      nome: 'Desconto 20%',
      descricao: '20% de desconto na próxima compra acima de R$ 30',
      pontos_necessarios: 200,
      categoria: 'Desconto',
      estoque: 100,
      status: 'Ativa',
      validade_dias: 60,
      created_date: '2024-01-10T14:30:00Z'
    },
    {
      id: 'rec-003',
      nome: 'Voucher R$50',
      descricao: 'Voucher de R$50 para usar em qualquer produto',
      pontos_necessarios: 500,
      categoria: 'Voucher',
      estoque: 0,
      status: 'Esgotada',
      validade_dias: 90,
      created_date: '2024-01-05T09:15:00Z'
    },
    {
      id: 'rec-004',
      nome: 'Copo Térmico',
      descricao: 'Copo térmico de 400ml com logo sustentável',
      pontos_necessarios: 300,
      categoria: 'Produto',
      estoque: 25,
      status: 'Ativa',
      validade_dias: 45,
      created_date: '2024-01-20T08:00:00Z'
    },
    {
      id: 'rec-005',
      nome: 'Ecobag Premium',
      descricao: 'Ecobag de algodão orgânico com design exclusivo',
      pontos_necessarios: 250,
      categoria: 'Produto',
      estoque: 3,
      status: 'Ativa',
      validade_dias: 60,
      created_date: '2024-01-18T11:20:00Z'
    }
  ];

  // Mock de vouchers
  private mockVouchers: Voucher[] = [
    {
      id: 'vouch-001',
      cliente_id: '1',
      cliente_nome: 'João Cliente',
      recompensa_id: 'rec-001',
      recompensa_nome: 'Café Grátis',
      codigo: 'GSR-CAFE-123456',
      pontos_utilizados: 100,
      data_resgate: '2024-01-15',
      data_validade: '2024-02-15',
      status: 'Ativo'
    },
    {
      id: 'vouch-002',
      cliente_id: '1',
      cliente_nome: 'João Cliente',
      recompensa_id: 'rec-002',
      recompensa_nome: 'Desconto 20%',
      codigo: 'GSR-DESC-789012',
      pontos_utilizados: 200,
      data_resgate: '2024-01-10',
      data_validade: '2024-01-05', // Voucher expirado
      status: 'Expirado'
    }
  ];

  // Mock de clientes
  private mockClientes: Cliente[] = [
    {
      id: '1',
      email: 'cliente@exemplo.com',
      nome: 'João Cliente',
      pontos_atuais: 750,
      total_pontos: 1200
    }
  ];

  /**
   * Busca todas as recompensas (mock preparado para backend)
   */
  getTodasRecompensas(): Observable<Recompensa[]> {
    console.log('🎁 Buscando recompensas...');
    return of([...this.mockRecompensas]).pipe(delay(500));
  }

  /**
   * Busca apenas recompensas ativas para o cliente
   */
  getRecompensasAtivas(): Observable<Recompensa[]> {
    console.log('🎁 Buscando recompensas ativas...');
    const recompensasAtivas = this.mockRecompensas.filter(
      r => r.status === 'Ativa' && r.estoque > 0
    );
    return of(recompensasAtivas).pipe(delay(400));
  }

  /**
   * Busca recompensa por ID
   */
  getRecompensaPorId(id: string): Observable<Recompensa | null> {
    const recompensa = this.mockRecompensas.find(r => r.id === id);
    return of(recompensa || null).pipe(delay(300));
  }

  /**
   * Cria uma nova recompensa (mock preparado para backend)
   */
  criarRecompensa(recompensaData: Omit<Recompensa, 'id' | 'created_date'>): Observable<Recompensa> {
    console.log('➕ Criando nova recompensa:', recompensaData);
    
    if (!recompensaData.nome?.trim() || 
        !recompensaData.descricao?.trim() || 
        recompensaData.pontos_necessarios <= 0 ||
        recompensaData.estoque < 0 ||
        recompensaData.validade_dias <= 0) {
        console.error('❌ Dados inválidos no service, não criando recompensa');
        throw new Error('Dados da recompensa são inválidos');
    }
    
    const novaRecompensa: Recompensa = {
        ...recompensaData,
        id: this.gerarId(),
        created_date: new Date().toISOString()
    };

    this.mockRecompensas.push(novaRecompensa);
    return of(novaRecompensa).pipe(delay(300));
  }

  /**
   * Atualiza uma recompensa existente (mock preparado para backend)
   */
  atualizarRecompensa(id: string, recompensaData: Partial<Recompensa>): Observable<Recompensa> {
    console.log('✏️ Atualizando recompensa:', id, recompensaData);
    
    const index = this.mockRecompensas.findIndex(r => r.id === id);
    if (index !== -1) {
      this.mockRecompensas[index] = { 
        ...this.mockRecompensas[index], 
        ...recompensaData 
      };
      return of(this.mockRecompensas[index]).pipe(delay(300));
    }
    
    throw new Error('Recompensa não encontrada');
  }

  /**
   * Exclui uma recompensa (mock preparado para backend)
   */
  excluirRecompensa(id: string): Observable<void> {
    console.log('🗑️ Excluindo recompensa:', id);
    
    this.mockRecompensas = this.mockRecompensas.filter(r => r.id !== id);
    return of(void 0).pipe(delay(300));
  }

  /**
   * Processa o resgate de uma recompensa
   */
  resgatarRecompensa(resgateData: ResgateData): Observable<Voucher> {
    console.log('🔄 Processando resgate:', resgateData);
    
    const { recompensa, cliente } = resgateData;

    // Validações
    if (cliente.pontos_atuais < recompensa.pontos_necessarios) {
      throw new Error('Pontos insuficientes para resgatar esta recompensa');
    }

    if (recompensa.estoque <= 0) {
      throw new Error('Recompensa esgotada');
    }

    if (recompensa.status !== 'Ativa') {
      throw new Error('Recompensa não está disponível');
    }

    // Gera código do voucher
    const codigo = `GSR-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    // Calcula datas
    const dataResgate = new Date();
    const dataValidade = new Date(dataResgate);
    dataValidade.setDate(dataValidade.getDate() + recompensa.validade_dias);

    // Cria voucher
    const novoVoucher: Voucher = {
      id: this.gerarVoucherId(),
      cliente_id: cliente.id,
      cliente_nome: cliente.nome,
      recompensa_id: recompensa.id,
      recompensa_nome: recompensa.nome,
      codigo: codigo,
      pontos_utilizados: recompensa.pontos_necessarios,
      data_resgate: dataResgate.toISOString().split('T')[0],
      data_validade: dataValidade.toISOString().split('T')[0],
      status: 'Ativo'
    };

    // Atualiza estoque da recompensa
    const recompensaIndex = this.mockRecompensas.findIndex(r => r.id === recompensa.id);
    if (recompensaIndex !== -1) {
      this.mockRecompensas[recompensaIndex].estoque -= 1;
      
      // Se estoque zerou, marca como esgotada
      if (this.mockRecompensas[recompensaIndex].estoque === 0) {
        this.mockRecompensas[recompensaIndex].status = 'Esgotada';
      }
    }

    // Atualiza pontos do cliente
    const clienteIndex = this.mockClientes.findIndex(c => c.id === cliente.id);
    if (clienteIndex !== -1) {
      this.mockClientes[clienteIndex].pontos_atuais -= recompensa.pontos_necessarios;
    }

    // Adiciona voucher
    this.mockVouchers.push(novoVoucher);

    console.log('✅ Resgate concluído com sucesso:', novoVoucher);
    return of(novoVoucher).pipe(delay(800));
  }

  /**
   * Busca vouchers por cliente
   */
  getVouchersPorCliente(clienteId: string): Observable<Voucher[]> {
    console.log('🎫 Buscando vouchers do cliente:', clienteId);
    const vouchersCliente = this.mockVouchers.filter(v => v.cliente_id === clienteId);
    return of(vouchersCliente).pipe(delay(500));
  }

  /**
   * Busca cliente por email
   */
  getClientePorEmail(email: string): Observable<Cliente | null> {
    console.log('👤 Buscando cliente por email:', email);
    const cliente = this.mockClientes.find(c => c.email === email);
    return of(cliente || null).pipe(delay(300));
  }

  /**
   * Busca cliente por ID
   */
  getClientePorId(id: string): Observable<Cliente | null> {
    const cliente = this.mockClientes.find(c => c.id === id);
    return of(cliente || null).pipe(delay(300));
  }

  /**
   * Atualiza dados do cliente
   */
  atualizarCliente(id: string, clienteData: Partial<Cliente>): Observable<Cliente> {
    const index = this.mockClientes.findIndex(c => c.id === id);
    if (index !== -1) {
      this.mockClientes[index] = { 
        ...this.mockClientes[index], 
        ...clienteData 
      };
      return of(this.mockClientes[index]).pipe(delay(300));
    }
    
    throw new Error('Cliente não encontrado');
  }

  /**
   * Gera ID único para novas recompensas
   */
  private gerarId(): string {
    return 'rec-' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Gera ID único para vouchers
   */
  private gerarVoucherId(): string {
    return 'vouch-' + Math.random().toString(36).substr(2, 9);
  }
}