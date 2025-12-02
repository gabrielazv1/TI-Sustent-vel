export interface SolicitacaoPontos {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  pontos_solicitados: number;
  numero_comanda: string;
  descricao: string;
  status: 'Pendente' | 'Aprovada' | 'Recusada';
  data_solicitacao: string;
  data_resposta?: string;
  motivo_recusa?: string;
  created_at?: string;
  updated_at?: string;
}