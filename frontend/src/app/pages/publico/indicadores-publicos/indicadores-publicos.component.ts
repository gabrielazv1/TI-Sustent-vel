import { Component, OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FeatherModule } from 'angular-feather';
import { RouterLink } from '@angular/router';
import { IndicadoresService, IndicadoresPublicos, MaterialMetric } from '../../../services/indicadores.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-indicadores-publicos',
  standalone: true,
  imports: [CommonModule, FeatherModule, RouterLink],
  templateUrl: './indicadores-publicos.component.html',
})
export class IndicadoresPublicosComponent implements OnInit {
  
  // Dados agora vêm do serviço
  public indicadores$!: Observable<IndicadoresPublicos>;
  public isLoading: boolean = true;

  // Valores para template (serão preenchidos pelo observable)
  public totalReaproveitado: number = 0;
  public totalEconomizado: number = 0;
  public clientesAtivos: number = 0;
  public totalPontos: number = 0;
  public materiaisOrdenados: MaterialMetric[] = [];

  constructor(private indicadoresService: IndicadoresService) { }

  ngOnInit(): void {
    this.carregarIndicadores();
  }

  /**
   * Carrega indicadores do serviço
   */
  private carregarIndicadores(): void {
    this.isLoading = true;
    
    this.indicadores$ = this.indicadoresService.getIndicadoresPublicos();
    
    this.indicadores$.subscribe({
      next: (data) => {
        this.totalReaproveitado = data.totalReaproveitado;
        this.totalEconomizado = data.totalEconomizado;
        this.clientesAtivos = data.clientesAtivos;
        this.totalPontos = data.totalPontos;
        this.materiaisOrdenados = data.materiais;
        this.isLoading = false;
        
        console.log('✅ Indicadores carregados:', data);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar indicadores:', error);
        this.isLoading = false;
      }
    });
  }
}