import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common'; 
import { FeatherModule } from 'angular-feather';
import { RecordDetail } from '../../../models/relatorio.model'; 



const CATEGORY_NAMES: { [key: string]: string } = {
  oil: "Óleo",
  paper: "Papel",
  food: "Alimentos",
  plastic: "Plástico",
  metal: "Metal"
};


interface SortConfig {
  key: keyof RecordDetail | 'date' | 'quantity' | 'savings';
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-records-table',
  standalone: true,

  imports: [CommonModule, FeatherModule, CurrencyPipe, DatePipe], 
  templateUrl: './records-table.component.html',
})
export class RecordsTableComponent implements OnChanges {
  

  @Input() data: RecordDetail[] = [];
  

  public currentPage: number = 1;
  public sortConfig: SortConfig = { key: "date", direction: "desc" };
  public itemsPerPage: number = 5;
  

  public sortedData: RecordDetail[] = [];
  public totalPages: number = 0;
  public startIndex: number = 0;
  public paginatedData: RecordDetail[] = [];

  constructor() { }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.processData();
    }
  }

  private processData(): void {

    this.sortedData = this.sortData(this.data, this.sortConfig);
    

    const totalPagesBefore = this.totalPages;
    this.totalPages = Math.ceil(this.sortedData.length / this.itemsPerPage);

    if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages > 0 ? this.totalPages : 1;
    }
    

    this.startIndex = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedData = this.sortedData.slice(this.startIndex, this.startIndex + this.itemsPerPage);
  }

  private sortData(data: RecordDetail[], config: SortConfig): RecordDetail[] {
    if (!config.key) return data;
    
    const sortableData = [...data];

    return sortableData.sort((a, b) => {
      let aValue: any = a[config.key];
      let bValue: any = b[config.key];


      if (config.key === 'date') {
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
      }


      if (config.key === 'material') {
        aValue = CATEGORY_NAMES[a.material];
        bValue = CATEGORY_NAMES[b.material];
        if (aValue < bValue) return config.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return config.direction === 'asc' ? 1 : -1;
        return 0;
      }


      if (aValue < bValue) return config.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return config.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  handleSort(key: keyof RecordDetail): void {
    this.sortConfig = {
      key,
      direction: this.sortConfig.key === key && this.sortConfig.direction === 'asc' ? 'desc' : 'asc',
    };
    this.currentPage = 1; 
    this.processData();
  }

  setCurrentPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.processData();
    }
  }

  getCategoryName(materialKey: string): string {
    return CATEGORY_NAMES[materialKey] || materialKey;
  }
  
  getMinIndex(startIndex: number, itemsPerPage: number, totalLength: number): number {
    return Math.min(startIndex + itemsPerPage, totalLength);
  }
}