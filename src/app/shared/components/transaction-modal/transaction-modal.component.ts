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
      <div class="modal-content dynamic-themed-modal"
           [style.--category-accent]="selectedCategoryColor"
           (click)="$event.stopPropagation()">
        <!-- Dynamic Category Accent Line -->
        <div class="modal-accent-bar" [style.background-color]="selectedCategoryColor"></div>

        <!-- Modal Header -->
        <div class="modal-header">
          <div class="header-icon-title">
            <div class="modal-icon-badge" [style.background-color]="selectedCategoryColor">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2">
                <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                <line x1="2" y1="10" x2="22" y2="10"></line>
              </svg>
            </div>
            <div>
              <div class="modal-title-row">
                <h3 class="modal-title">{{ editTransaction ? 'Edit Transaction' : 'New Transaction' }}</h3>
                @if (selectedCategory) {
                  <span class="category-indicator-pill"
                        [style.background-color]="selectedCategoryColor + '20'"
                        [style.color]="selectedCategoryColor">
                    <span class="cat-dot" [style.background-color]="selectedCategoryColor"></span>
                    {{ selectedCategory.name }}
                  </span>
                }
              </div>
              <p class="modal-desc">{{ editTransaction ? 'Update recorded financial entry' : 'Record income or expense to your tracker' }}</p>
            </div>
          </div>
          <button type="button" class="btn-icon" (click)="close.emit()" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Form Body -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="modal-body">
          <!-- Type Switcher -->
          <div class="form-group">
            <label class="form-label">Transaction Type <span class="required-star">*</span></label>
            <div class="type-segmented-control">
              <button type="button"
                      class="type-btn"
                      [class.active]="selectedType === 'EXPENSE'"
                      (click)="setType('EXPENSE')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
                  <polyline points="17 18 23 18 23 12"></polyline>
                </svg>
                <span>Expense</span>
              </button>

              <button type="button"
                      class="type-btn"
                      [class.active]="selectedType === 'INCOME'"
                      (click)="setType('INCOME')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                <span>Income</span>
              </button>
            </div>
          </div>

          <!-- Category & Amount Grid -->
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">Category <span class="required-star">*</span></label>
              <div class="input-wrapper">
                <select class="form-control category-select"
                        [class.is-invalid]="form.get('categoryId')?.touched && form.get('categoryId')?.invalid"
                        formControlName="categoryId"
                        (change)="onCategoryChanged()">
                  <option [ngValue]="null" disabled>Select {{ selectedType | titlecase }} Category</option>
                  @for (cat of filteredCategories; track cat.id) {
                    <option [value]="cat.id">
                      {{ cat.name }}
                    </option>
                  }
                </select>
              </div>
              @if (form.get('categoryId')?.touched && form.get('categoryId')?.errors) {
                <span class="field-error">Category is required</span>
              }
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Amount ({{ storage.currency() }}) <span class="required-star">*</span></label>
              <div class="input-wrapper">
                <span class="input-icon-left currency-symbol" [style.color]="selectedCategoryColor">{{ storage.currency() }}</span>
                <input type="number"
                       step="0.01"
                       min="0.01"
                       placeholder="0.00"
                       class="form-control has-icon-left"
                       [class.is-invalid]="form.get('amount')?.touched && form.get('amount')?.invalid"
                       formControlName="amount">
              </div>
              @if (form.get('amount')?.touched && form.get('amount')?.errors) {
                <span class="field-error">Amount must be greater than 0</span>
              }
            </div>
          </div>

          <!-- Date & Description Grid -->
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">Transaction Date <span class="required-star">*</span></label>
              <input type="date"
                     class="form-control"
                     [class.is-invalid]="form.get('transactionDate')?.touched && form.get('transactionDate')?.invalid"
                     formControlName="transactionDate">
              @if (form.get('transactionDate')?.touched && form.get('transactionDate')?.errors) {
                <span class="field-error">Date is required</span>
              }
            </div>

            <div class="form-group flex-1">
              <label class="form-label">Payment Mode</label>
              <select class="form-control" formControlName="paymentMode">
                <option value="UPI">UPI</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Description <span class="required-star">*</span></label>
            <input type="text"
                   placeholder="e.g. Monthly Salary, Grocery Shopping, Electric Bill"
                   class="form-control"
                   [class.is-invalid]="form.get('description')?.touched && form.get('description')?.invalid"
                   formControlName="description">
            @if (form.get('description')?.touched && form.get('description')?.errors) {
              <span class="field-error">Description is required (max 255 characters)</span>
            }
          </div>

          <!-- Modal Footer Actions -->
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close.emit()">
              Cancel
            </button>
            <button type="submit"
                    class="btn btn-primary dynamic-btn"
                    [style.background-color]="selectedCategoryColor"
                    [style.border-color]="selectedCategoryColor"
                    [disabled]="form.invalid || loading">
              {{ loading ? 'Saving...' : (editTransaction ? 'Update Entry' : 'Save Transaction') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .dynamic-themed-modal {
      position: relative;
      overflow: hidden;
      transition: border-color 0.3s ease, box-shadow 0.3s ease;
    }

    .modal-accent-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      transition: background-color 0.3s ease;
    }

    .header-icon-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .modal-icon-badge {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background-color 0.3s ease;
    }

    .modal-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .category-indicator-pill {
      font-size: 0.76rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: var(--radius-full);
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.3s ease;
    }

    .cat-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }

    .modal-desc {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-top: 1px;
    }

    .type-segmented-control {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: var(--bg-surface-subtle);
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
    }

    .type-btn {
      padding: 8px;
      font-size: 0.86rem;
      font-weight: 600;
      border: none;
      border-radius: var(--radius-sm);
      cursor: pointer;
      background: transparent;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all var(--transition-fast);
    }

    .type-btn.active {
      background-color: var(--bg-surface);
      color: var(--text-main);
      box-shadow: var(--shadow-subtle);
    }

    .form-row {
      display: flex;
      gap: 14px;
    }

    .flex-1 {
      flex: 1;
    }

    .currency-symbol {
      font-weight: 700;
      font-size: 0.95rem;
      transition: color 0.3s ease;
    }

    .dynamic-btn {
      transition: background-color 0.3s ease, transform var(--transition-fast);
    }

    @media (max-width: 480px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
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
      paymentMode: ['UPI'],
      transactionDate: [this.editTransaction?.transactionDate || today, Validators.required],
      description: [this.editTransaction?.description || '', [Validators.required, Validators.maxLength(255)]]
    });

    if (this.editTransaction) {
      this.selectedType = this.editTransaction.type;
    }

    this.loadCategories();
  }

  public loadCategories(): void {
    this.categoryService.getCategories(undefined, true).subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.categories = res.response;
          this.filterCategoriesByType();
        }
      }
    });
  }

  get selectedCategory(): CategoryResponse | undefined {
    const id = Number(this.form?.value?.categoryId);
    return this.categories.find(c => c.id === id);
  }

  get selectedCategoryColor(): string {
    return this.selectedCategory?.color || (this.selectedType === 'INCOME' ? '#10b981' : '#1a73e8');
  }

  public onCategoryChanged(): void {
    // Dynamic styling triggers reactively via getter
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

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
