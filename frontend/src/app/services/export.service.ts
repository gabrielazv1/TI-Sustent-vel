import { Injectable } from '@angular/core';
import { RelatorioData } from '../models/relatorio.model';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  /**
   * ✅ Exporta dados para CSV
   */
  exportToCSV(data: RelatorioData, filters: any): void {
    console.log('Exportando para CSV...', filters);

    // Prepara o conteúdo CSV
    let csvContent = '';

    // ========== CABEÇALHO ==========
    csvContent += '=== RELATÓRIO DE SUSTENTABILIDADE ===\n';
    csvContent += `Gerado em: ${new Date().toLocaleString('pt-BR')}\n`;
    csvContent += `Período: ${this.formatDate(filters.startDate)} até ${this.formatDate(filters.endDate)}\n`;
    csvContent += `Categoria: ${this.getCategoryLabel(filters.category)}\n`;
    csvContent += '\n';

    // ========== PERFORMANCE AMBIENTAL E FINANCEIRA ==========
    csvContent += '=== PERFORMANCE AMBIENTAL E FINANCEIRA ===\n';
    csvContent += 'Período,Volume (kg),Economia (R$),Meta (kg),CO₂ Evitado (kg),Água Preservada (L)\n';
    
    data.performance.forEach(item => {
      csvContent += `${item.date},${item.volume},${item.savings},${item.goal},${item.co2Saved || 0},${item.waterSaved || 0}\n`;
    });
    
    csvContent += '\n';

    // ========== TOTAIS DE PERFORMANCE ==========
    const totals = this.calculatePerformanceTotals(data.performance);
    csvContent += '=== TOTAIS ===\n';
    csvContent += `Volume Total,${totals.volume} kg\n`;
    csvContent += `Economia Total,R$ ${totals.savings.toLocaleString('pt-BR')}\n`;
    csvContent += `CO₂ Total Evitado,${totals.co2} kg\n`;
    csvContent += `Água Total Preservada,${totals.water} L\n`;
    csvContent += '\n';

    // ========== DISTRIBUIÇÃO POR CATEGORIA ==========
    csvContent += '=== DISTRIBUIÇÃO POR CATEGORIA ===\n';
    csvContent += 'Categoria,Valor (%),Valor Financeiro (R$),CO₂ Evitado (kg),Água Preservada (L)\n';
    
    data.categories.forEach(item => {
      const categoryName = this.getCategoryName(item.category);
      csvContent += `${categoryName},${item.value}%,${item.amount},${item.co2Saved || 0},${item.waterSaved || 0}\n`;
    });
    
    csvContent += '\n';

    // ========== REGISTROS DETALHADOS ==========
    csvContent += '=== REGISTROS DETALHADOS ===\n';
    csvContent += 'Data,Material,Quantidade,Unidade,Economia (R$),CO₂ Evitado (kg),Água Preservada (L)\n';
    
    data.records.forEach(item => {
      csvContent += `${this.formatDate(item.date)},${item.material},${item.quantity},${item.unit},${item.savings},${item.co2Saved || 0},${item.waterSaved || 0}\n`;
    });

    // ========== DOWNLOAD ==========
    this.downloadFile(csvContent, 'relatorio-sustentabilidade.csv', 'text/csv;charset=utf-8;');
  }

  /**
   * ✅ Exporta dados para PDF (usando HTML e print)
   */
  exportToPDF(data: RelatorioData, filters: any): void {
    console.log('Exportando para PDF...', filters);

    // Cria uma janela temporária com conteúdo HTML formatado
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF');
      return;
    }

    const htmlContent = this.generatePDFHTML(data, filters);
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Aguarda o carregamento e dispara a impressão
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }

  /**
   * ✅ Gera HTML formatado para PDF
   */
  private generatePDFHTML(data: RelatorioData, filters: any): string {
    const totals = this.calculatePerformanceTotals(data.performance);
    
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Relatório de Sustentabilidade</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            padding: 40px;
            color: #1f2937;
            line-height: 1.6;
          }
          
          .header {
            text-align: center;
            border-bottom: 3px solid #059669;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          
          .header h1 {
            color: #059669;
            font-size: 28px;
            margin-bottom: 10px;
          }
          
          .header .info {
            color: #6b7280;
            font-size: 14px;
          }
          
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          
          .section-title {
            background: #f3f4f6;
            padding: 10px 15px;
            border-left: 4px solid #059669;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
          }
          
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          
          .stat-card {
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 15px;
          }
          
          .stat-card .label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
            font-weight: 600;
            margin-bottom: 5px;
          }
          
          .stat-card .value {
            font-size: 24px;
            font-weight: 700;
            color: #059669;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 13px;
          }
          
          table thead {
            background: #f3f4f6;
          }
          
          table th {
            padding: 12px 8px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 2px solid #d1d5db;
          }
          
          table td {
            padding: 10px 8px;
            border-bottom: 1px solid #e5e7eb;
          }
          
          table tbody tr:hover {
            background: #f9fafb;
          }
          
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          
          @media print {
            body { padding: 20px; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <!-- CABEÇALHO -->
        <div class="header">
          <h1>Relatório de Sustentabilidade</h1>
          <div class="info">
            <p>Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
            <p>Período: ${this.formatDate(filters.startDate)} até ${this.formatDate(filters.endDate)}</p>
            <p>Categoria: ${this.getCategoryLabel(filters.category)}</p>
          </div>
        </div>

        <!-- RESUMO GERAL -->
        <div class="section">
          <div class="section-title">Resumo Geral</div>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="label">Volume Total Reaproveitado</div>
              <div class="value">${totals.volume.toLocaleString('pt-BR')} kg</div>
            </div>
            <div class="stat-card">
              <div class="label">Economia Total Gerada</div>
              <div class="value">R$ ${totals.savings.toLocaleString('pt-BR')}</div>
            </div>
            <div class="stat-card">
              <div class="label">CO₂ Total Evitado</div>
              <div class="value">${totals.co2.toLocaleString('pt-BR')} kg</div>
            </div>
            <div class="stat-card">
              <div class="label">Água Total Preservada</div>
              <div class="value">${totals.water.toLocaleString('pt-BR')} L</div>
            </div>
          </div>
        </div>

        <!-- PERFORMANCE MENSAL -->
        <div class="section">
          <div class="section-title">Performance Mensal</div>
          <table>
            <thead>
              <tr>
                <th>Período</th>
                <th class="text-right">Volume (kg)</th>
                <th class="text-right">Economia (R$)</th>
                <th class="text-right">CO₂ Evitado (kg)</th>
                <th class="text-right">Água Preservada (L)</th>
              </tr>
            </thead>
            <tbody>
              ${data.performance.map(item => `
                <tr>
                  <td>${item.date}</td>
                  <td class="text-right">${item.volume.toLocaleString('pt-BR')}</td>
                  <td class="text-right">R$ ${item.savings.toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.co2Saved || 0).toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.waterSaved || 0).toLocaleString('pt-BR')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- DISTRIBUIÇÃO POR CATEGORIA -->
        <div class="section">
          <div class="section-title">Distribuição por Categoria</div>
          <table>
            <thead>
              <tr>
                <th>Categoria</th>
                <th class="text-right">Participação (%)</th>
                <th class="text-right">Valor Financeiro (R$)</th>
                <th class="text-right">CO₂ Evitado (kg)</th>
                <th class="text-right">Água Preservada (L)</th>
              </tr>
            </thead>
            <tbody>
              ${data.categories.map(item => `
                <tr>
                  <td>${this.getCategoryName(item.category)}</td>
                  <td class="text-right">${item.value}%</td>
                  <td class="text-right">R$ ${item.amount.toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.co2Saved || 0).toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.waterSaved || 0).toLocaleString('pt-BR')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- REGISTROS DETALHADOS -->
        <div class="section">
          <div class="section-title">Registros Detalhados (Últimos ${Math.min(10, data.records.length)})</div>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Material</th>
                <th class="text-right">Quantidade</th>
                <th class="text-right">Economia (R$)</th>
                <th class="text-right">CO₂ (kg)</th>
                <th class="text-right">Água (L)</th>
              </tr>
            </thead>
            <tbody>
              ${data.records.slice(0, 10).map(item => `
                <tr>
                  <td>${this.formatDate(item.date)}</td>
                  <td>${item.material}</td>
                  <td class="text-right">${item.quantity} ${item.unit}</td>
                  <td class="text-right">R$ ${item.savings.toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.co2Saved || 0).toLocaleString('pt-BR')}</td>
                  <td class="text-right">${(item.waterSaved || 0).toLocaleString('pt-BR')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- RODAPÉ -->
        <div class="footer">
          <p>Relatório gerado automaticamente pelo Sistema de Gestão Sustentável de Recursos</p>
          <p>© ${new Date().getFullYear()} - Todos os direitos reservados</p>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * ✅ Calcula totais da performance
   */
  private calculatePerformanceTotals(performance: any[]) {
    return performance.reduce((acc, item) => ({
      volume: acc.volume + item.volume,
      savings: acc.savings + item.savings,
      co2: acc.co2 + (item.co2Saved || 0),
      water: acc.water + (item.waterSaved || 0)
    }), { volume: 0, savings: 0, co2: 0, water: 0 });
  }

  /**
   * ✅ Faz download de arquivo
   */
  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob(['\ufeff' + content], { type: mimeType }); // \ufeff = BOM para UTF-8
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.URL.revokeObjectURL(url);
    
    console.log('Download iniciado:', filename);
  }

  /**
   * ✅ Formata data para exibição
   */
  private formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
  }

  /**
   * ✅ Retorna nome da categoria
   */
  private getCategoryName(category: string): string {
    const names: { [key: string]: string } = {
      oil: 'Óleo',
      paper: 'Papel',
      food: 'Alimentos',
      plastic: 'Plástico',
      metal: 'Metal',
      co2: 'CO₂ Evitado',
      water: 'Água Preservada',
      others: 'Outros'
    };
    return names[category] || category;
  }

  /**
   * ✅ Retorna label do filtro de categoria
   */
  private getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      all: 'Todos os Materiais',
      oil: 'Óleo',
      paper: 'Papel',
      food: 'Alimentos',
      plastic: 'Plástico',
      metal: 'Metal',
      co2: 'CO₂ Evitado',
      water: 'Água Preservada'
    };
    return labels[category] || 'Todos';
  }
}