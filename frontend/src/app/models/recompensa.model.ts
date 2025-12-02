export interface Recompensa {
  id: string;
  nome: string;
  descricao: string;
  pontos_necessarios: number;
  estoque: number;
  validade_dias: number;
  status: 'Ativa' | 'Inativa';
  categoria?: string;
}