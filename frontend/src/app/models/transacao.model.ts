export interface Transacao {
  id: string;
  tipo: 'Acúmulo' | 'Resgate';
  pontos: number;
  descricao: string;
  data: string;
  cliente_id: string;
  cliente_nome?: string;
  created_at?: string;
  updated_at?: string;
}