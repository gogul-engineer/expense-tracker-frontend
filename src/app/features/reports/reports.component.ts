import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../core/services/report.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
import { CategoryResponse } from '../../core/models/category.models';
import { TransactionType } from '../../core/models/transaction.models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reports-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Reports</span>
      </div>

      <div class="page-header-row">
        <div>
          <h1 class="page-title">Export Financial Reports</h1>
          <p class="page-subtitle">Generate and download Excel-compatible CSV statements with custom date filters and category breakdowns.</p>
        </div>
      </div>

      <!-- Export Configuration Card -->
      <div class="fin-card max-w-720">
        <h3 class="card-title">Generate Transactions Report (CSV)</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Transaction Type</label>
            <select class="form-control" [(ngModel)]="selectedType">
              <option [ngValue]="null">All (Income & Expenses)</option>
              <option value="INCOME">Income Only</option>
              <option value="EXPENSE">Expenses Only</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="form-control" [(ngModel)]="selectedCategoryId">
              <option [ngValue]="null">All Categories</option>
              @for (cat of categories; track cat.id) {
                <option [value]="cat.id">{{ cat.name }} ({{ cat.type }})</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="date" class="form-control" [(ngModel)]="startDate">
          </div>

          <div class="form-group">
            <label class="form-label">End Date</label>
            <input type="date" class="form-control" [(ngModel)]="endDate">
          </div>
        </div>

        <div class="actions-row mt-24">
          <button class="btn btn-primary" (click)="downloadCsv()" [disabled]="downloading">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            {{ downloading ? 'Generating CSV...' : 'Download CSV Report' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .crumb-active {
      color: var(--text-main);
      font-weight: 600;
    }

    .page-header-row {
      margin-bottom: 24px;
    }

    .max-w-720 {
      max-width: 720px;
    }

    .card-title {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 24px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    @media (max-width: 640px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ReportsComponent implements OnInit {
  private reportService = inject(ReportService);
  private categoryService = inject(CategoryService);
  public storage = inject(StorageService);

  public categories: CategoryResponse[] = [];
  public selectedType: TransactionType | null = null;
  public selectedCategoryId: number | null = null;
  public startDate = '';
  public endDate = '';
  public downloading = false;

  ngOnInit(): void {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const today = now.toISOString().split('T')[0];

    this.startDate = firstDay;
    this.endDate = today;

    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.categories = res.response;
        }
      }
    });
  }

  public downloadCsv(): void {
    this.downloading = true;
    this.reportService.exportTransactionsCsv(
      this.selectedType || undefined,
      this.selectedCategoryId || undefined,
      this.startDate || undefined,
      this.endDate || undefined
    ).subscribe({
      next: (blob) => {
        this.downloading = false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `finops-transactions-${this.startDate}-to-${this.endDate}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.downloading = false;
        alert('Failed to generate CSV report.');
      }
    });
  }
}
