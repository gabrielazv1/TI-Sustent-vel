export interface Material {
  id?: string;
  tipo: string;
  quantidade: number;
  unidade: 'kg' | 'L';
  data: string;
  valor_economizado?: number;
  created_date?: string;
}