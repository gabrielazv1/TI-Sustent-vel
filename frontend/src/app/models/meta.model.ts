export interface Meta {
  id?: string;
  titulo: string;
  descricao: string;
  tipo_material: string;
  valor_meta: number;
  periodo: string;
  data_inicio: string;
  data_fim: string;
  status: 'Ativa' | 'Concluída' | 'Cancelada';
  created_date?: string;
  progresso_atual?: number;
  porcentagem?: number;
}