import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionRequest, TransactionResponse, TransactionType } from '../../core/models/transaction.models';
import { CategoryResponse } from '../../core/models/category.models';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { TransactionModalComponent } from '../../shared/components/transaction-modal/transaction-modal.component';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MetricCardComponent,
    TransactionModalComponent
  ],
  template: `
    <div class="transactions-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Transactions</span>
      </div>

      <!-- Page Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Financial Transactions</h1>
          <p class="page-subtitle">Track, filter, and manage all your income and expenses in real-time.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openAddModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Add Transaction</span>
        </button>
      </div>

      <!-- Metric Summary Cards -->
      <div class="metrics-grid">
        <app-metric-card
          label="Total Income"
          [value]="summaryIncome"
          [isAmount]="true"
          type="income"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='23 6 13.5 15.5 8.5 10.5 1 18'></polyline><polyline points='17 6 23 6 23 12'></polyline></svg>">
        </app-metric-card>

        <app-metric-card
          label="Total Expenses"
          [value]="summaryExpense"
          [isAmount]="true"
          type="expense"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='23 18 13.5 8.5 8.5 13.5 1 6'></polyline><polyline points='17 18 23 18 23 12'></polyline></svg>">
        </app-metric-card>

        <app-metric-card
          label="Net Balance"
          [value]="summaryBalance"
          [isAmount]="true"
          type="balance"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='1' y='4' width='22' height='16' rx='2' ry='2'></rect><line x1='1' y1='10' x2='23' y2='10'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Total Entries"
          [value]="transactions.length"
          [isAmount]="false"
          type="transactions"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='17 1 21 5 17 9'></polyline><path d='M3 11V9a4 4 0 0 1 4-4h14'></path><polyline points='7 23 3 19 7 15'></polyline><path d='M21 13v2a4 4 0 0 1-4 4H3'></path></svg>">
        </app-metric-card>
      </div>

      <!-- Filter Controls Bar -->
      <div class="fin-card filter-card mt-20">
        <div class="filter-search">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text"
                 placeholder="Search by description or category..."
                 class="filter-input search-box"
                 [(ngModel)]="searchQuery"
                 (ngModelChange)="applyLocalFilters()">
        </div>

        <div class="filter-group">
          <!-- Dynamic Category Dropdown from Backend -->
          <select class="form-control filter-select" [(ngModel)]="selectedCategoryId" (ngModelChange)="loadTransactions()">
            <option [ngValue]="null">All Categories</option>
            @for (cat of categories; track cat.id) {
              <option [value]="cat.id">{{ cat.name }} ({{ cat.type | titlecase }})</option>
            }
          </select>

          <!-- Type Filter -->
          <select class="form-control filter-select" [(ngModel)]="selectedType" (ngModelChange)="loadTransactions()">
            <option [ngValue]="null">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>

          <!-- Date Filter -->
          <input type="date"
                 class="form-control filter-date"
                 [(ngModel)]="selectedDate"
                 (ngModelChange)="loadTransactions()"
                 title="Filter by specific date">

          <button type="button" class="btn btn-secondary btn-sm" (click)="resetFilters()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Transactions Table Card -->
      <div class="fin-card mt-20">
        <div class="card-header-clean">
          <div>
            <h3 class="card-clean-title">Recorded Transactions</h3>
            <p class="card-clean-sub">Showing {{ filteredTransactions.length }} results</p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="fin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (loading) {
                <tr>
                  <td colspan="7" class="text-center py-24 text-muted">
                    Loading transactions...
                  </td>
                </tr>
              } @else if (filteredTransactions.length > 0) {
                @for (tx of filteredTransactions; track tx.id) {
                  <tr>
                    <td class="cell-date">{{ formatDate(tx.transactionDate) }}</td>
                    <td class="cell-category">
                      <div class="cat-pill">
                        <span class="cat-icon-badge" [innerHTML]="getCategoryIcon(tx.categoryName)"></span>
                        <span class="cat-title">{{ tx.categoryName }}</span>
                      </div>
                    </td>
                    <td class="cell-desc">{{ tx.description || '—' }}</td>
                    <td class="cell-amount" [class.amount-income]="tx.type === 'INCOME'" [class.amount-expense]="tx.type === 'EXPENSE'">
                      {{ tx.type === 'INCOME' ? '+' : '-' }} {{ storage.currency() }}{{ tx.amount }}
                    </td>
                    <td>
                      <span class="badge" [class.badge-income]="tx.type === 'INCOME'" [class.badge-expense]="tx.type === 'EXPENSE'">
                        {{ tx.type | titlecase }}
                      </span>
                    </td>
                    <td>
                      <span class="badge badge-success">Completed</span>
                    </td>
                    <td class="text-right">
                      <div class="row-actions">
                        <button type="button"
                                class="btn-action-icon"
                                (click)="openEditModal(tx)"
                                title="Edit Transaction">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button type="button"
                                class="btn-action-icon text-danger"
                                (click)="deleteTransaction(tx.id)"
                                title="Delete Transaction">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              } @else {
                <tr>
                  <td colspan="7">
                    <div class="empty-state">
                      <div class="empty-icon">📊</div>
                      <h4 class="empty-title">No transactions found</h4>
                      <p class="empty-desc">No transaction entries matched your selected filters. Try adjusting dates or categories.</p>
                      <button type="button" class="btn btn-primary btn-sm" (click)="openAddModal()">Add Transaction</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      @if (showModal) {
        <app-transaction-modal
          [editTransaction]="editingTransaction"
          (close)="closeModal()"
          (saved)="onSaveTransaction($event)">
        </app-transaction-modal>
      }
    </div>
  `,
  styles: [`
    .transactions-page {
      display: flex;
      flex-direction: column;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 4px;
    }

    .mt-20 {
      margin-top: 20px;
    }

    .filter-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      padding: 14px 20px;
    }

    .filter-search {
      position: relative;
      flex: 1;
      min-width: 240px;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-light);
    }

    .search-box {
      width: 100%;
      height: 38px;
      padding: 6px 12px 6px 36px;
      border-radius: var(--radius-md);
      font-size: 0.86rem;
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .filter-select, .filter-date {
      height: 38px;
      width: auto;
      min-width: 140px;
      font-size: 0.84rem;
    }

    .cell-date {
      font-size: 0.82rem;
      color: var(--text-muted);
      white-space: nowrap;
    }

    .cat-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .cat-icon-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--brand-primary);
    }

    .cat-title {
      font-weight: 600;
      color: var(--text-main);
    }

    .cell-desc {
      color: var(--text-secondary);
    }

    .cell-amount {
      font-weight: 800;
      font-size: 0.95rem;
      white-space: nowrap;
    }

    .amount-income {
      color: var(--color-success);
    }

    .amount-expense {
      color: var(--color-danger);
    }

    .text-right {
      text-align: right;
    }

    .row-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-action-icon {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: none;
      border: 1px solid transparent;
      color: var(--text-muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }

    .btn-action-icon:hover {
      background: var(--bg-surface-subtle);
      color: var(--text-main);
    }

    .btn-action-icon.text-danger:hover {
      background: var(--color-danger-bg);
      color: var(--color-danger-text);
    }

    .py-24 {
      padding-top: 24px;
      padding-bottom: 24px;
    }

    .text-center {
      text-align: center;
    }

    @media (max-width: 1200px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 768px) {
      .filter-card {
        flex-direction: column;
        align-items: stretch;
      }
      .filter-search {
        width: 100%;
        min-width: 0;
      }
      .filter-group {
        width: 100%;
      }
      .filter-select, .filter-date {
        flex: 1;
        min-width: 120px;
      }
    }

    @media (max-width: 640px) {
      .metrics-grid {
        grid-template-columns: 1fr;
        gap: 14px;
      }
      .filter-group {
        flex-direction: column;
        align-items: stretch;
      }
      .filter-select, .filter-date {
        width: 100%;
      }
    }
  `]
})
export class TransactionsComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private categoryService = inject(CategoryService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);

  public transactions: TransactionResponse[] = [];
  public filteredTransactions: TransactionResponse[] = [];
  public categories: CategoryResponse[] = [];
  public loading = false;

  // Summary counts
  public summaryIncome = 0;
  public summaryExpense = 0;
  public summaryBalance = 0;

  // Filters
  public searchQuery = '';
  public selectedCategoryId: number | null = null;
  public selectedType: TransactionType | null = null;
  public selectedDate = '';

  // Modal state
  public showModal = false;
  public editingTransaction: TransactionResponse | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.loadTransactions();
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

  public loadTransactions(): void {
    this.loading = true;
    const startDate = this.selectedDate || undefined;
    const endDate = this.selectedDate || undefined;
    const catId = this.selectedCategoryId || undefined;
    const type = this.selectedType || undefined;

    this.transactionService.getTransactions(type, catId, startDate, endDate).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS' && res.response) {
          this.transactions = res.response;
          this.calculateSummaries();
          this.applyLocalFilters();
        }
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err?.error?.message || 'Failed to load transactions.');
      }
    });
  }

  public calculateSummaries(): void {
    let inc = 0;
    let exp = 0;
    for (const t of this.transactions) {
      if (t.type === 'INCOME') inc += Number(t.amount);
      else exp += Number(t.amount);
    }
    this.summaryIncome = inc;
    this.summaryExpense = exp;
    this.summaryBalance = (inc - exp);
  }

  public applyLocalFilters(): void {
    let result = [...this.transactions];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(t =>
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.categoryName && t.categoryName.toLowerCase().includes(q))
      );
    }

    this.filteredTransactions = result;
  }

  public resetFilters(): void {
    this.searchQuery = '';
    this.selectedCategoryId = null;
    this.selectedType = null;
    this.selectedDate = '';
    this.loadTransactions();
  }

  public openAddModal(): void {
    this.editingTransaction = null;
    this.showModal = true;
  }

  public openEditModal(tx: TransactionResponse): void {
    this.editingTransaction = tx;
    this.showModal = true;
  }

  public closeModal(): void {
    this.showModal = false;
    this.editingTransaction = null;
  }

  public onSaveTransaction(req: TransactionRequest): void {
    if (this.editingTransaction) {
      this.transactionService.updateTransaction(this.editingTransaction.id, req).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Transaction updated successfully!');
          this.closeModal();
          this.loadTransactions();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to update transaction.');
        }
      });
    } else {
      this.transactionService.createTransaction(req).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Transaction recorded successfully!');
          this.closeModal();
          this.loadTransactions();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to record transaction.');
        }
      });
    }
  }

  public deleteTransaction(id: number): void {
    if (confirm('Are you sure you want to delete this transaction entry?')) {
      this.transactionService.deleteTransaction(id).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Transaction deleted successfully.');
          this.loadTransactions();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to delete transaction.');
        }
      });
    }
  }

  public formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  public getCategoryIcon(name?: string): string {
    const n = (name || '').toLowerCase();
    if (n.includes('food') || n.includes('dining') || n.includes('groceries')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path></svg>`;
    }
    if (n.includes('salary') || n.includes('income')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>`;
    }
    if (n.includes('shopping')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>`;
    }
    if (n.includes('travel') || n.includes('flight')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>`;
  }
}
