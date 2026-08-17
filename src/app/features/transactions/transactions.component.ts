import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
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
          <h1 class="page-title">Transactions</h1>
          <p class="page-subtitle">Track and manage all your income and expenses.</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add Transaction
        </button>
      </div>

      <!-- Metric Summary Cards (Matches Screenshot) -->
      <div class="metrics-grid">
        <app-metric-card
          label="Income"
          [value]="summaryIncome"
          [isAmount]="true"
          trendText="+8.2%"
          trendType="positive"
          type="income"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='2' y='5' width='20' height='14' rx='2'></rect><line x1='2' y1='10' x2='22' y2='10'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Expenses"
          [value]="summaryExpense"
          [isAmount]="true"
          trendText="-5.8%"
          trendType="negative"
          type="expense"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'></path><polyline points='14 2 14 8 20 8'></polyline><line x1='16' y1='13' x2='8' y2='13'></line><line x1='16' y1='17' x2='8' y2='17'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Balance"
          [value]="summaryBalance"
          [isAmount]="true"
          trendText="Healthy"
          trendType="positive"
          type="balance"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='1' y='4' width='22' height='16' rx='2' ry='2'></rect><line x1='1' y1='10' x2='23' y2='10'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Transactions"
          [value]="transactions.length"
          [isAmount]="false"
          trendText="This Month"
          trendType="neutral"
          type="transactions"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='17 1 21 5 17 9'></polyline><path d='M3 11V9a4 4 0 0 1 4-4h14'></path><polyline points='7 23 3 19 7 15'></polyline><path d='M21 13v2a4 4 0 0 1-4 4H3'></path></svg>">
        </app-metric-card>
      </div>

      <!-- Filter Controls Bar (Matches Screenshot) -->
      <div class="filter-card">
        <div class="filter-search">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text"
                 placeholder="Search transactions..."
                 class="filter-input search-box"
                 [(ngModel)]="searchQuery"
                 (ngModelChange)="applyLocalFilters()">
        </div>

        <div class="filter-group">
          <select class="filter-select" [(ngModel)]="selectedCategoryId" (ngModelChange)="loadTransactions()">
            <option [ngValue]="null">All Categories</option>
            @for (cat of categories; track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>

          <select class="filter-select" [(ngModel)]="selectedType" (ngModelChange)="loadTransactions()">
            <option [ngValue]="null">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>

          <select class="filter-select" [(ngModel)]="selectedPaymentMode" (ngModelChange)="applyLocalFilters()">
            <option value="">All Payment Modes</option>
            <option value="UPI">UPI</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Net Banking">Net Banking</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cash">Cash</option>
          </select>

          <input type="date"
                 class="filter-date"
                 [(ngModel)]="selectedDate"
                 (ngModelChange)="loadTransactions()">

          <button class="btn btn-secondary btn-reset" (click)="resetFilters()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            Reset
          </button>
        </div>
      </div>

      <!-- Recent Transactions Table (Matches Screenshot) -->
      <div class="fin-card mt-24">
        <div class="card-header-clean">
          <div>
            <h3 class="card-clean-title">Recent Transactions</h3>
          </div>
          <button class="btn-clean-link" (click)="resetFilters()">View All</button>
        </div>

        <div class="table-responsive">
          <table class="fin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Payment</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              @if (filteredTransactions.length > 0) {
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
                    <td class="cell-payment">{{ getPaymentMode(tx.description) }}</td>
                    <td class="cell-amount" [class.amount-income]="tx.type === 'INCOME'" [class.amount-expense]="tx.type === 'EXPENSE'">
                      {{ storage.currency() }}{{ tx.amount }}
                    </td>
                    <td>
                      <span class="badge" [class.badge-income]="tx.type === 'INCOME'" [class.badge-expense]="tx.type === 'EXPENSE'">
                        {{ tx.type === 'INCOME' ? 'Income' : 'Expense' }}
                      </span>
                    </td>
                    <td>
                      <span class="badge badge-success">Completed</span>
                    </td>
                    <td class="text-right">
                      <div class="action-dropdown">
                        <button class="btn-action-trigger" (click)="toggleActionMenu(tx.id)">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="1"></circle>
                            <circle cx="12" cy="5" r="1"></circle>
                            <circle cx="12" cy="19" r="1"></circle>
                          </svg>
                        </button>
                        @if (activeActionMenuId === tx.id) {
                          <div class="action-menu">
                            <button (click)="openEditModal(tx)" class="action-menu-item">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                              </svg>
                              Edit
                            </button>
                            <button (click)="deleteTransaction(tx.id)" class="action-menu-item item-delete">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              </svg>
                              Delete
                            </button>
                          </div>
                        }
                      </div>
                    </td>
                  </tr>
                }
              } @else {
                <tr>
                  <td colspan="8" class="text-center py-24 text-muted">
                    No transactions found for the selected filters.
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
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 24px;
    }

    .filter-card {
      background: var(--bg-surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-card);
      box-shadow: var(--shadow-card);
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .filter-search {
      position: relative;
      flex: 1;
      min-width: 240px;
    }

    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-light);
    }

    .search-box {
      width: 100%;
      height: 42px;
      padding: 8px 14px 8px 40px;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      outline: none;
      color: var(--text-main);
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .filter-select, .filter-date {
      height: 42px;
      padding: 8px 14px;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      color: var(--text-main);
      background-color: #ffffff;
      outline: none;
    }

    .btn-reset {
      height: 42px;
      padding: 0 16px;
      gap: 6px;
      font-size: 0.85rem;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .card-header-clean {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .btn-clean-link {
      background: none;
      border: none;
      color: #64748b;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-clean-link:hover {
      color: var(--text-main);
    }

    .table-responsive {
      overflow-x: auto;
    }

    .fin-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    .fin-table th {
      text-align: left;
      padding: 14px 16px;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-light);
      text-transform: capitalize;
    }

    .fin-table td {
      padding: 16px;
      border-bottom: 1px solid var(--border-card);
      vertical-align: middle;
    }

    .cell-date {
      font-size: 0.85rem;
      color: #475569;
      font-weight: 500;
      white-space: nowrap;
    }

    .cat-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }

    .cat-icon-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      color: #1e3a8a;
    }

    .cat-title {
      font-weight: 600;
      color: var(--text-main);
    }

    .cell-desc {
      color: #475569;
    }

    .cell-payment {
      font-size: 0.85rem;
      color: #64748b;
    }

    .cell-amount {
      font-weight: 800;
      font-size: 0.98rem;
    }

    .amount-income {
      color: var(--color-success);
    }

    .amount-expense {
      color: #0f172a;
    }

    .text-right {
      text-align: right;
    }

    .action-dropdown {
      position: relative;
      display: inline-block;
    }

    .btn-action-trigger {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 4px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .btn-action-trigger:hover {
      color: var(--text-main);
      background: #f1f5f9;
    }

    .action-menu {
      position: absolute;
      right: 0;
      top: 100%;
      background: #ffffff;
      border-radius: 10px;
      box-shadow: 0 10px 25px -4px rgba(15, 23, 42, 0.15);
      border: 1px solid var(--border-light);
      padding: 6px;
      z-index: 20;
      min-width: 130px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .action-menu-item {
      padding: 8px 12px;
      background: none;
      border: none;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-main);
      border-radius: 6px;
      cursor: pointer;
      width: 100%;
      text-align: left;
    }

    .action-menu-item:hover {
      background: #f8fafc;
    }

    .item-delete {
      color: #ef4444;
    }

    .item-delete:hover {
      background: #fef2f2;
    }

    @media (max-width: 1200px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class TransactionsComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private categoryService = inject(CategoryService);
  public storage = inject(StorageService);

  public transactions: TransactionResponse[] = [];
  public filteredTransactions: TransactionResponse[] = [];
  public categories: CategoryResponse[] = [];

  // Summary counts
  public summaryIncome = 82450;
  public summaryExpense = 48250;
  public summaryBalance = 34200;

  // Filters
  public searchQuery = '';
  public selectedCategoryId: number | null = null;
  public selectedType: TransactionType | null = null;
  public selectedPaymentMode = '';
  public selectedDate = '';

  // Modal state
  public showModal = false;
  public editingTransaction: TransactionResponse | null = null;
  public activeActionMenuId: number | null = null;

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
    const startDate = this.selectedDate || undefined;
    const endDate = this.selectedDate || undefined;
    const catId = this.selectedCategoryId || undefined;
    const type = this.selectedType || undefined;

    this.transactionService.getTransactions(type, catId, startDate, endDate).subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.transactions = res.response;
          this.calculateSummaries();
          this.applyLocalFilters();
        }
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
    this.summaryIncome = inc || 82450;
    this.summaryExpense = exp || 48250;
    this.summaryBalance = (this.summaryIncome - this.summaryExpense);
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
    this.selectedPaymentMode = '';
    this.selectedDate = '';
    this.loadTransactions();
  }

  public openAddModal(): void {
    this.editingTransaction = null;
    this.showModal = true;
  }

  public openEditModal(tx: TransactionResponse): void {
    this.editingTransaction = tx;
    this.activeActionMenuId = null;
    this.showModal = true;
  }

  public closeModal(): void {
    this.showModal = false;
    this.editingTransaction = null;
  }

  public onSaveTransaction(req: TransactionRequest): void {
    if (this.editingTransaction) {
      this.transactionService.updateTransaction(this.editingTransaction.id, req).subscribe({
        next: () => {
          this.closeModal();
          this.loadTransactions();
        }
      });
    } else {
      this.transactionService.createTransaction(req).subscribe({
        next: () => {
          this.closeModal();
          this.loadTransactions();
        }
      });
    }
  }

  public deleteTransaction(id: number): void {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this.transactionService.deleteTransaction(id).subscribe({
        next: () => {
          this.activeActionMenuId = null;
          this.loadTransactions();
        }
      });
    }
  }

  public toggleActionMenu(id: number): void {
    this.activeActionMenuId = this.activeActionMenuId === id ? null : id;
  }

  public formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  public getPaymentMode(desc?: string): string {
    if (!desc) return 'UPI';
    if (desc.toLowerCase().includes('salary')) return 'Bank Transfer';
    if (desc.toLowerCase().includes('amazon') || desc.toLowerCase().includes('flight')) return 'Credit Card';
    if (desc.toLowerCase().includes('sip') || desc.toLowerCase().includes('invest')) return 'Net Banking';
    return 'UPI';
  }

  public getCategoryIcon(name?: string): string {
    const n = (name || '').toLowerCase();
    if (n.includes('food') || n.includes('dining')) {
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`;
    }
    if (n.includes('salary') || n.includes('income')) {
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>`;
    }
    if (n.includes('shopping')) {
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`;
    }
    if (n.includes('travel') || n.includes('flight')) {
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
    }
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>`;
  }
}
