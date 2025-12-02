import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Material } from '../models/material.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  private mockMateriais: Material[] = [
    {
      id: '1',
      tipo: 'Papel',
      quantidade: 250,
      unidade: 'kg',
      data: '2024-10-15',
      valor_economizado: 85.50
    },
    {
      id: '2',
      tipo: 'Papel',
      quantidade: 300,
      unidade: 'kg', 
      data: '2024-10-20',
      valor_economizado: 102.00
    },
    {
      id: '3',
      tipo: 'Óleo',
      quantidade: 50,
      unidade: 'L',
      data: '2024-10-18',
      valor_economizado: 45.00
    },
    {
      id: '4',
      tipo: 'Alimentos',
      quantidade: 200,
      unidade: 'kg',
      data: '2024-10-22',
      valor_economizado: 120.00
    }
  ];

  getMateriais(): Observable<Material[]> {
    console.log('📦 Buscando materiais (MOCK)');
    return of(this.mockMateriais).pipe(delay(500));
  }

  criarMaterial(material: Partial<Material>): Observable<Material> {
    console.log('➕ Criando material (MOCK):', material);
    
    if (!material.tipo || 
        !material.quantidade ||
        material.quantidade <= 0 ||
        !material.unidade ||
        !material.data) {
      console.error('❌ Dados inválidos no service, não criando material');
      throw new Error('Dados do material são inválidos');
    }
    
    const novoMaterial: Material = {
      ...material as Material,
      id: Date.now().toString(),
      created_date: new Date().toISOString()
    };
    this.mockMateriais.push(novoMaterial);
    return of(novoMaterial).pipe(delay(300));
  }

  atualizarMaterial(id: string, material: Partial<Material>): Observable<Material> {
    console.log('✏️ Atualizando material (MOCK):', id, material);
    const index = this.mockMateriais.findIndex(m => m.id === id);
    if (index !== -1) {
      this.mockMateriais[index] = { ...this.mockMateriais[index], ...material };
      return of(this.mockMateriais[index]).pipe(delay(300));
    }
    throw new Error('Material não encontrado');
  }

  excluirMaterial(id: string): Observable<void> {
    console.log('🗑️ Excluindo material (MOCK):', id);
    this.mockMateriais = this.mockMateriais.filter(m => m.id !== id);
    return of(void 0).pipe(delay(300));
  }
}