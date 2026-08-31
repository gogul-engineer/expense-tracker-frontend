import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BudgetService } from '../../core/services/budget.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { BudgetResponse } from '../../core/models/budget.models';
import { CategoryResponse } from '../../core/models/category.models';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="budget-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Budgets</span>
      </div>

      <!-- Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Budget Management</h1>
          <p class="page-subtitle">Set monthly category budgets and track spending limits with live utilization.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openAddBudgetModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Set Category Budget</span>
        </button>
      </div>

      <!-- Month Selector Toolbar -->
      <div class="fin-card month-bar">
        <div class="month-selector">
          <label class="selector-lbl">Viewing Budget For:</label>
          <input type="month"
                 class="form-control month-input"
                 [(ngModel)]="selectedMonth"
                 (ngModelChange)="loadBudgets()">
        </div>
        <div class="budget-summary-badge">
          <span>Total Allocated: <strong>{{ storage.currency() }}{{ totalAllocated }}</strong></span>
          <span class="sep">|</span>
          <span>Total Spent: <strong class="text-danger">{{ storage.currency() }}{{ totalSpent }}</strong></span>
        </div>
      </div>

      <!-- Budget Cards Grid -->
      <div class="budget-grid mt-24">
        @if (loading) {
          <div class="fin-card col-span-all empty-box">
            <p class="text-muted">Loading budgets...</p>
          </div>
        } @else if (budgets.length > 0) {
          @for (budget of budgets; track budget.id) {
            <div class="fin-card budget-card">
              <div class="card-top">
                <div class="cat-badge">
                  <span class="cat-icon" [innerHTML]="getCategoryIcon(budget.categoryName)"></span>
                  <h3 class="cat-name">{{ budget.categoryName }}</h3>
                </div>
                <div class="action-btns">
                  <button type="button" class="btn-icon-subtle" (click)="openEditBudgetModal(budget)" title="Edit Budget">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button type="button" class="btn-icon-subtle text-danger" (click)="deleteBudget(budget.id)" title="Delete Budget">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="budget-amounts">
                <div>
                  <span class="amt-lbl">Spent</span>
                  <span class="amt-val spent">{{ storage.currency() }}{{ budget.spentAmount }}</span>
                </div>
                <div class="text-right">
                  <span class="amt-lbl">Budget</span>
                  <span class="amt-val">{{ storage.currency() }}{{ budget.amount }}</span>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="progress-track">
                <div class="progress-bar"
                     [style.width.%]="getProgressWidth(budget.percentageUsed)"
                     [class.progress-danger]="budget.percentageUsed >= 100"
                     [class.progress-warning]="budget.percentageUsed >= 80 && budget.percentageUsed < 100"
                     [class.progress-success]="budget.percentageUsed < 80">
                </div>
              </div>

              <div class="card-bottom">
                <span class="pct-text"
                      [class.text-danger]="budget.percentageUsed >= 100"
                      [class.text-warning]="budget.percentageUsed >= 80 && budget.percentageUsed < 100"
                      [class.text-success]="budget.percentageUsed < 80">
                  {{ budget.percentageUsed }}% Used
                </span>
                <span class="rem-text">
                  {{ storage.currency() }}{{ budget.remainingAmount >= 0 ? budget.remainingAmount : 0 }} left
                </span>
              </div>
            </div>
          }
        } @else {
          <div class="fin-card col-span-all empty-box">
            <div class="empty-state">
              <div class="empty-icon">🎯</div>
              <h3 class="empty-title">No Budgets Set For {{ formatMonthLabel(selectedMonth) }}</h3>
              <p class="empty-desc">Set a spending target for your categories to prevent overspending.</p>
              <button type="button" class="btn btn-primary btn-sm" (click)="openAddBudgetModal()">Create First Budget</button>
            </div>
          </div>
        }
      </div>

      <!-- Add/Edit Budget Modal -->
      @if (showModal) {
        <div class="modal-backdrop" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">{{ editingBudget ? 'Edit Category Budget' : 'Set Category Budget' }}</h3>
              <button type="button" class="btn-icon" (click)="closeModal()">✕</button>
            </div>

            <form [formGroup]="budgetForm" (ngSubmit)="saveBudget()" novalidate class="modal-body">
              <div class="form-group">
                <label class="form-label">Expense Category <span class="required-star">*</span></label>
                <select class="form-control"
                        [class.is-invalid]="budgetForm.get('categoryId')?.touched && budgetForm.get('categoryId')?.invalid"
                        formControlName="categoryId">
                  <option [ngValue]="null" disabled>Select Expense Category</option>
                  @for (cat of expenseCategories; track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
                @if (budgetForm.get('categoryId')?.touched && budgetForm.get('categoryId')?.errors) {
                  <span class="field-error">Expense category is required</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Budget Month <span class="required-star">*</span></label>
                <input type="month"
                       class="form-control"
                       [class.is-invalid]="budgetForm.get('budgetMonth')?.touched && budgetForm.get('budgetMonth')?.invalid"
                       formControlName="budgetMonth">
                @if (budgetForm.get('budgetMonth')?.touched && budgetForm.get('budgetMonth')?.errors) {
                  <span class="field-error">Budget month is required</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Budget Limit Amount ({{ storage.currency() }}) <span class="required-star">*</span></label>
                <input type="number"
                       step="0.01"
                       min="1"
                       placeholder="e.g. 5000"
                       class="form-control"
                       [class.is-invalid]="budgetForm.get('amount')?.touched && budgetForm.get('amount')?.invalid"
                       formControlName="amount">
                @if (budgetForm.get('amount')?.touched && budgetForm.get('amount')?.errors) {
                  <span class="field-error">Budget amount must be at least {{ storage.currency() }}1.00</span>
                }
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="budgetForm.invalid || saving">
                  {{ saving ? 'Saving...' : (editingBudget ? 'Update Budget' : 'Save Budget') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .budget-page {
      display: flex;
      flex-direction: column;
    }

    .month-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .month-selector {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .selector-lbl {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .month-input {
      height: 38px;
      width: auto;
      font-size: 0.88rem;
    }

    .budget-summary-badge {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 0.88rem;
      color: var(--text-main);
    }

    .budget-summary-badge .sep {
      color: var(--border-light);
    }

    .budget-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
      gap: 20px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .budget-card {
      display: flex;
      flex-direction: column;
      gap: 14px;
      position: relative;
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cat-badge {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .cat-icon {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-subtle);
      color: var(--brand-primary);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cat-name {
      font-size: 1.02rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .action-btns {
      display: flex;
      gap: 4px;
    }

    .btn-icon-subtle {
      background: none;
      border: none;
      padding: 6px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      color: var(--text-light);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }

    .btn-icon-subtle:hover {
      background: var(--bg-surface-subtle);
      color: var(--text-main);
    }

    .btn-icon-subtle.text-danger:hover {
      background: var(--color-danger-bg);
      color: var(--color-danger-text);
    }

    .budget-amounts {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .amt-lbl {
      display: block;
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
    }

    .amt-val {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .amt-val.spent {
      color: var(--color-danger);
    }

    .card-bottom {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .pct-text {
      color: var(--color-success);
    }

    .rem-text {
      color: var(--text-muted);
    }

    .col-span-all {
      grid-column: 1 / -1;
    }

    .empty-box {
      text-align: center;
      padding: 32px 24px;
    }

    .text-danger {
      color: var(--color-danger) !important;
    }

    .text-warning {
      color: var(--color-warning) !important;
    }

    .text-success {
      color: var(--color-success) !important;
    }

    .text-right {
      text-align: right;
    }

    @media (max-width: 768px) {
      .month-bar {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
      }
      .month-selector {
        width: 100%;
        justify-content: space-between;
      }
      .budget-summary-badge {
        justify-content: space-between;
        width: 100%;
        font-size: 0.8rem;
      }
      .budget-grid {
        grid-template-columns: 1fr;
        gap: 14px;
      }
    }
  `]
})
export class BudgetComponent implements OnInit {
  private budgetService = inject(BudgetService);
  private categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);
  public storage = inject(StorageService);
  private toast = inject(ToastService);

  public budgets: BudgetResponse[] = [];
  public expenseCategories: CategoryResponse[] = [];
  public selectedMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  public loading = false;
  public saving = false;

  public totalAllocated = 0;
  public totalSpent = 0;

  public showModal = false;
  public editingBudget: BudgetResponse | null = null;
  public budgetForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
    this.loadBudgets();
  }

  private initForm(): void {
    this.budgetForm = this.fb.group({
      categoryId: [null, Validators.required],
      budgetMonth: [this.selectedMonth, Validators.required],
      amount: [null, [Validators.required, Validators.min(1)]]
    });
  }

  public loadCategories(): void {
    this.categoryService.getCategories('EXPENSE', true).subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.expenseCategories = res.response;
        }
      }
    });
  }

  public loadBudgets(): void {
    this.loading = true;
    const monthParam = `${this.selectedMonth}-01`;
    this.budgetService.getBudgets(monthParam).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS' && res.response) {
          this.budgets = res.response;
          this.calculateTotals();
        }
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err?.error?.message || 'Failed to load monthly budgets.');
      }
    });
  }

  private calculateTotals(): void {
    this.totalAllocated = this.budgets.reduce((acc, b) => acc + Number(b.amount || 0), 0);
    this.totalSpent = this.budgets.reduce((acc, b) => acc + Number(b.spentAmount || 0), 0);
  }

  public getProgressWidth(pct: number): number {
    return Math.min(Math.max(pct || 0, 0), 100);
  }

  public formatMonthLabel(monthStr: string): string {
    const d = new Date(`${monthStr}-01`);
    return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  public openAddBudgetModal(): void {
    this.editingBudget = null;
    this.budgetForm.reset({
      categoryId: this.expenseCategories[0]?.id || null,
      budgetMonth: this.selectedMonth,
      amount: null
    });
    this.showModal = true;
  }

  public openEditBudgetModal(b: BudgetResponse): void {
    this.editingBudget = b;
    this.budgetForm.patchValue({
      categoryId: b.categoryId,
      budgetMonth: b.budgetMonth.slice(0, 7),
      amount: b.amount
    });
    this.showModal = true;
  }

  public closeModal(): void {
    this.showModal = false;
    this.editingBudget = null;
  }

  public saveBudget(): void {
    if (this.budgetForm.invalid) {
      this.budgetForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const val = this.budgetForm.value;
    const req = {
      categoryId: Number(val.categoryId),
      budgetMonth: `${val.budgetMonth}-01`,
      amount: Number(val.amount)
    };

    if (this.editingBudget) {
      this.budgetService.updateBudget(this.editingBudget.id, req).subscribe({
        next: (res) => {
          this.saving = false;
          this.toast.success(res.message || 'Budget updated successfully!');
          this.closeModal();
          this.loadBudgets();
        },
        error: (err) => {
          this.saving = false;
          this.toast.error(err?.error?.message || 'Failed to update budget.');
        }
      });
    } else {
      this.budgetService.createBudget(req).subscribe({
        next: (res) => {
          this.saving = false;
          this.toast.success(res.message || 'Budget set successfully!');
          this.closeModal();
          this.loadBudgets();
        },
        error: (err) => {
          this.saving = false;
          this.toast.error(err?.error?.message || 'Failed to create budget.');
        }
      });
    }
  }

  public deleteBudget(id: number): void {
    if (confirm('Are you sure you want to remove this budget target?')) {
      this.budgetService.deleteBudget(id).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Budget target removed.');
          this.loadBudgets();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to delete budget.');
        }
      });
    }
  }

  public getCategoryIcon(name?: string): string {
    const n = (name || '').toLowerCase();
    if (n.includes('food') || n.includes('groceries') || n.includes('dining')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path></svg>`;
    }
    if (n.includes('shopping')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>`;
    }
    if (n.includes('travel') || n.includes('flight')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`;
  }
}
