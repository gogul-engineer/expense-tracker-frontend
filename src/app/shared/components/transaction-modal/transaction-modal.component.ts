import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoryResponse, CategoryType } from '../../../core/models/category.models';
import { TransactionRequest, TransactionResponse, TransactionType } from '../../../core/models/transaction.models';
import { CategoryService } from '../../../core/services/category.service';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-transaction-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" (click)="onBackdropClick($event)">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <div class="header-icon-title">
            <div class="modal-icon-badge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                <line x1="2" y1="10" x2="22" y2="10"></line>
              </svg>
            </div>
            <div>
              <h3 class="modal-title">{{ editTransaction ? 'Edit Transaction' : 'Add Transaction' }}</h3>
              <p class="modal-desc">Record your income or expense</p>
            </div>
          </div>
          <button type="button" class="btn-close" (click)="close.emit()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Form Body -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="modal-body">
          <!-- Type Switcher -->
          <div class="form-group">
            <label class="form-label">Transaction Type</label>
            <div class="type-segmented-control">
              <button type="button"
                      class="type-btn"
                      [class.active]="selectedType === 'INCOME'"
                      (click)="setType('INCOME')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                Income
              </button>

              <button type="button"
                      class="type-btn"
                      [class.active]="selectedType === 'EXPENSE'"
                      (click)="setType('EXPENSE')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
                  <polyline points="17 18 23 18 23 12"></polyline>
                </svg>
                Expense
              </button>
            </div>
          </div>

          <!-- Category & Amount Grid -->
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">Category</label>
              <div class="input-wrapper">
                <span class="input-icon-left">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    <polyline points="2 17 12 22 22 17"></polyline>
                    <polyline points="2 12 12 17 22 12"></polyline>
                  </svg>
                </span>
                <select class="form-control has-icon-left" formControlName="categoryId">
                  <option [ngValue]="null" disabled>Select Category</option>
                  @for (cat of filteredCategories; track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Amount ({{ storage.currency() }})</label>
              <div class="input-wrapper">
                <span class="input-icon-left currency-symbol">{{ storage.currency() }}</span>
                <input type="number"
                       step="0.01"
                       min="0.01"
                       placeholder="0.00"
                       class="form-control has-icon-left"
                       formControlName="amount">
              </div>
            </div>
          </div>

          <!-- Payment Mode & Date Grid -->
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">Payment Mode</label>
              <div class="input-wrapper">
                <span class="input-icon-left">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                    <line x1="1" y1="10" x2="23" y2="10"></line>
                  </svg>
                </span>
                <select class="form-control has-icon-left" formControlName="paymentMode">
                  <option value="UPI">UPI</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Date</label>
              <div class="input-wrapper">
                <input type="date"
                       class="form-control"
                       formControlName="transactionDate">
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Description</label>
            <div class="input-wrapper">
              <span class="input-icon-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
              </span>
              <input type="text"
                     placeholder="e.g. Domino's Pizza, Salary, Flight Booking"
                     class="form-control has-icon-left"
                     formControlName="description">
            </div>
          </div>

          <!-- Notes (Optional) -->
          <div class="form-group">
            <label class="form-label">Notes (Optional)</label>
            <textarea class="form-control notes-area"
                      rows="2"
                      placeholder="Add any extra details or tags..."
                      formControlName="notes"></textarea>
          </div>

          <!-- Modal Footer Actions -->
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close.emit()">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">
              {{ loading ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-header {
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-light);
    }

    .header-icon-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .modal-icon-badge {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: #0b1528;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-title {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .modal-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .btn-close {
      background: none;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: color 0.15s;
    }

    .btn-close:hover {
      color: var(--text-main);
    }

    .modal-body {
      padding: 24px;
    }

    .type-segmented-control {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 12px;
    }

    .type-btn {
      padding: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      background: transparent;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .type-btn.active {
      background-color: #0b1528;
      color: #ffffff;
      box-shadow: 0 2px 6px rgba(11, 21, 40, 0.2);
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .flex-1 {
      flex: 1;
    }

    .currency-symbol {
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--text-main);
    }

    .notes-area {
      height: auto;
      resize: vertical;
    }

    .modal-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--border-light);
    }
  `]
})
export class TransactionModalComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  public storage = inject(StorageService);

  @Input() editTransaction?: TransactionResponse | null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<TransactionRequest>();

  public form!: FormGroup;
  public categories: CategoryResponse[] = [];
  public filteredCategories: CategoryResponse[] = [];
  public selectedType: TransactionType = 'EXPENSE';
  public loading = false;

  ngOnInit(): void {
    const today = new Date().toISOString().split('T')[0];

    this.form = this.fb.group({
      categoryId: [this.editTransaction?.categoryId || null, Validators.required],
      type: [this.editTransaction?.type || 'EXPENSE', Validators.required],
      amount: [this.editTransaction?.amount || null, [Validators.required, Validators.min(0.01)]],
      paymentMode: ['UPI', Validators.required],
      transactionDate: [this.editTransaction?.transactionDate || today, Validators.required],
      description: [this.editTransaction?.description || '', [Validators.required, Validators.maxLength(255)]],
      notes: ['']
    });

    if (this.editTransaction) {
      this.selectedType = this.editTransaction.type;
    }

    this.loadCategories();
  }

  public loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.categories = res.response;
          this.filterCategoriesByType();
        }
      }
    });
  }

  public setType(type: TransactionType): void {
    this.selectedType = type;
    this.form.patchValue({ type });
    this.filterCategoriesByType();
  }

  private filterCategoriesByType(): void {
    this.filteredCategories = this.categories.filter(c => c.type === this.selectedType && c.active);
    if (!this.filteredCategories.some(c => c.id === this.form.value.categoryId)) {
      this.form.patchValue({ categoryId: this.filteredCategories[0]?.id || null });
    }
  }

  public onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }

  public onSubmit(): void {
    if (this.form.invalid) return;

    const val = this.form.value;
    const req: TransactionRequest = {
      categoryId: Number(val.categoryId),
      type: val.type,
      amount: Number(val.amount),
      transactionDate: val.transactionDate,
      description: val.description.trim()
    };

    this.saved.emit(req);
  }
}
