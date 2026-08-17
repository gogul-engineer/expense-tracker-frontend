import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../core/services/report.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { CategoryResponse } from '../../core/models/category.models';
import { TransactionType } from '../../core/models/transaction.models';

type ExportFormat = 'PDF' | 'EXCEL' | 'CSV';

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
          <p class="page-subtitle">Download formatted PDF statements, Excel spreadsheets (.xlsx), or raw CSV ledgers with custom filters.</p>
        </div>
      </div>

      <!-- Export Configuration Card -->
      <div class="fin-card max-w-760">
        <div class="card-header-clean">
          <div>
            <h3 class="card-clean-title">Select Export Format</h3>
            <p class="card-clean-sub">Choose your desired report format and configure date/category parameters.</p>
          </div>
        </div>

        <!-- Format Selector Cards -->
        <div class="format-grid mb-24">
          <!-- PDF Option -->
          <div class="format-card"
               [class.active]="selectedFormat === 'PDF'"
               (click)="selectedFormat = 'PDF'">
            <div class="format-icon pdf-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            <div class="format-info">
              <span class="format-title">PDF Statement (.pdf)</span>
              <span class="format-desc">Executive summary, income/expense breakdown, branded header</span>
            </div>
            <div class="format-radio">
              <span class="radio-dot" [class.selected]="selectedFormat === 'PDF'"></span>
            </div>
          </div>

          <!-- Excel Option -->
          <div class="format-card"
               [class.active]="selectedFormat === 'EXCEL'"
               (click)="selectedFormat = 'EXCEL'">
            <div class="format-icon excel-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
              </svg>
            </div>
            <div class="format-info">
              <span class="format-title">Excel Spreadsheet (.xlsx)</span>
              <span class="format-desc">Auto-styled table, formula totals, color-coded rows</span>
            </div>
            <div class="format-radio">
              <span class="radio-dot" [class.selected]="selectedFormat === 'EXCEL'"></span>
            </div>
          </div>

          <!-- CSV Option -->
          <div class="format-card"
               [class.active]="selectedFormat === 'CSV'"
               (click)="selectedFormat = 'CSV'">
            <div class="format-icon csv-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="4 7 4 4 20 4 20 7"></polyline>
                <line x1="9" y1="20" x2="15" y2="20"></line>
                <line x1="12" y1="4" x2="12" y2="20"></line>
              </svg>
            </div>
            <div class="format-info">
              <span class="format-title">CSV Ledger (.csv)</span>
              <span class="format-desc">UTF-8 comma separated data for importing to accounting software</span>
            </div>
            <div class="format-radio">
              <span class="radio-dot" [class.selected]="selectedFormat === 'CSV'"></span>
            </div>
          </div>
        </div>

        <!-- Date Range Presets -->
        <div class="presets-row mb-20">
          <span class="presets-label">Quick Presets:</span>
          <div class="preset-buttons">
            <button type="button" class="btn btn-secondary btn-sm" (click)="setPreset('this-month')">This Month</button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="setPreset('last-month')">Last Month</button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="setPreset('last-3-months')">Last 3 Months</button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="setPreset('ytd')">Year to Date</button>
          </div>
        </div>
        
        <!-- Filters Grid -->
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Transaction Type</label>
            <select class="form-control" [(ngModel)]="selectedType">
              <option [ngValue]="null">All Types (Income & Expense)</option>
              <option value="INCOME">Income Only</option>
              <option value="EXPENSE">Expenses Only</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="form-control" [(ngModel)]="selectedCategoryId">
              <option [ngValue]="null">All Categories</option>
              @for (cat of categories; track cat.id) {
                <option [value]="cat.id">{{ cat.name }} ({{ cat.type | titlecase }})</option>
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

        @if (startDate && endDate && startDate > endDate) {
          <div class="alert alert-danger mt-12">
            <span>Start date cannot be after end date.</span>
          </div>
        }

        <!-- Download Action -->
        <div class="actions-row mt-24">
          <button type="button"
                  class="btn btn-primary btn-lg"
                  (click)="downloadReport()"
                  [disabled]="downloading || (startDate && endDate && startDate > endDate)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>
              {{ downloading ? ('Generating ' + selectedFormat + ' Statement...') : ('Download ' + selectedFormat + ' Report') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-page {
      display: flex;
      flex-direction: column;
    }

    .max-w-760 {
      max-width: 760px;
    }

    .mb-24 {
      margin-bottom: 24px;
    }

    .mb-20 {
      margin-bottom: 20px;
    }

    .mt-12 {
      margin-top: 12px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .format-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .format-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 18px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
      background: var(--bg-surface-subtle);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .format-card:hover {
      border-color: var(--brand-primary);
      background: var(--bg-surface);
      transform: translateY(-1px);
    }

    .format-card.active {
      border-color: var(--brand-primary);
      background: var(--brand-primary-subtle);
      box-shadow: 0 0 0 1px var(--brand-primary);
    }

    .format-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .pdf-icon {
      background: #fee2e2;
      color: #dc2626;
    }

    .excel-icon {
      background: #dcfce7;
      color: #16a34a;
    }

    .csv-icon {
      background: #e0f2fe;
      color: #0284c7;
    }

    .format-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .format-title {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .format-desc {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .format-radio {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .radio-dot {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 2px solid var(--border-card);
      display: inline-block;
      position: relative;
    }

    .radio-dot.selected {
      border-color: var(--brand-primary);
      background: var(--brand-primary);
      box-shadow: inset 0 0 0 3px var(--bg-surface);
    }

    .presets-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      background: var(--bg-surface-subtle);
      padding: 10px 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
    }

    .presets-label {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-muted);
    }

    .preset-buttons {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }

    .btn-lg {
      padding: 12px 24px;
      font-size: 0.95rem;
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
  private toast = inject(ToastService);

  public selectedFormat: ExportFormat = 'PDF';
  public categories: CategoryResponse[] = [];
  public selectedType: TransactionType | null = null;
  public selectedCategoryId: number | null = null;
  public startDate = '';
  public endDate = '';
  public downloading = false;

  ngOnInit(): void {
    this.setPreset('this-month');
    this.loadCategories();
  }

  public setPreset(preset: 'this-month' | 'last-month' | 'last-3-months' | 'ytd'): void {
    const now = new Date();
    const pad = (n: number) => n < 10 ? `0${n}` : `${n}`;

    if (preset === 'this-month') {
      this.startDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
      this.endDate = now.toISOString().split('T')[0];
    } else if (preset === 'last-month') {
      const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDayOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      this.startDate = `${prevMonthDate.getFullYear()}-${pad(prevMonthDate.getMonth() + 1)}-01`;
      this.endDate = `${lastDayOfPrevMonth.getFullYear()}-${pad(lastDayOfPrevMonth.getMonth() + 1)}-${pad(lastDayOfPrevMonth.getDate())}`;
    } else if (preset === 'last-3-months') {
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      this.startDate = `${threeMonthsAgo.getFullYear()}-${pad(threeMonthsAgo.getMonth() + 1)}-01`;
      this.endDate = now.toISOString().split('T')[0];
    } else if (preset === 'ytd') {
      this.startDate = `${now.getFullYear()}-01-01`;
      this.endDate = now.toISOString().split('T')[0];
    }
  }

  public loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.categories = res.response;
        }
      }
    });
  }

  public downloadReport(): void {
    this.downloading = true;
    const type = this.selectedType || undefined;
    const catId = this.selectedCategoryId || undefined;
    const sDate = this.startDate || undefined;
    const eDate = this.endDate || undefined;

    let obs;
    let ext = 'pdf';

    if (this.selectedFormat === 'PDF') {
      obs = this.reportService.exportTransactionsPdf(type, catId, sDate, eDate);
      ext = 'pdf';
    } else if (this.selectedFormat === 'EXCEL') {
      obs = this.reportService.exportTransactionsExcel(type, catId, sDate, eDate);
      ext = 'xlsx';
    } else {
      obs = this.reportService.exportTransactionsCsv(type, catId, sDate, eDate);
      ext = 'csv';
    }

    obs.subscribe({
      next: (blob) => {
        this.downloading = false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `finops-transactions-${this.startDate}-to-${this.endDate}.${ext}`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toast.success(`${this.selectedFormat} report generated and downloaded!`);
      },
      error: (err) => {
        this.downloading = false;
        this.toast.error(err?.error?.message || `Failed to generate ${this.selectedFormat} report.`);
      }
    });
  }
}
