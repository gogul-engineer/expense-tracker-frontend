import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { ToastService } from '../../core/services/toast.service';
import { CategoryRequest, CategoryResponse, CategoryType } from '../../core/models/category.models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="categories-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Categories</span>
      </div>

      <!-- Page Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Category Management</h1>
          <p class="page-subtitle">Personalize your income and expense categories with custom colors and organization.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openAddModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Add Category</span>
        </button>
      </div>

      <!-- Summary Stat Badges -->
      <div class="stats-row">
        <div class="fin-card stat-card">
          <span class="stat-lbl">Total Categories</span>
          <span class="stat-val">{{ categories.length }}</span>
        </div>
        <div class="fin-card stat-card">
          <span class="stat-lbl">Income Categories</span>
          <span class="stat-val text-success">{{ incomeCount }}</span>
        </div>
        <div class="fin-card stat-card">
          <span class="stat-lbl">Expense Categories</span>
          <span class="stat-val text-danger">{{ expenseCount }}</span>
        </div>
        <div class="fin-card stat-card">
          <span class="stat-lbl">Active Categories</span>
          <span class="stat-val text-info">{{ activeCount }}</span>
        </div>
      </div>

      <!-- Search & Filters Bar -->
      <div class="fin-card filter-card mt-20">
        <div class="filter-search">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text"
                 placeholder="Search categories..."
                 class="filter-input search-box"
                 [(ngModel)]="searchQuery"
                 (ngModelChange)="applyLocalFilters()">
        </div>

        <div class="filter-group">
          <select class="form-control filter-select" [(ngModel)]="selectedTypeFilter" (ngModelChange)="loadCategories()">
            <option [ngValue]="null">All Types</option>
            <option value="INCOME">Income Only</option>
            <option value="EXPENSE">Expense Only</option>
          </select>

          <select class="form-control filter-select" [(ngModel)]="selectedActiveFilter" (ngModelChange)="loadCategories()">
            <option [ngValue]="null">All Statuses</option>
            <option [ngValue]="true">Active Only</option>
            <option [ngValue]="false">Inactive Only</option>
          </select>

          <button type="button" class="btn btn-secondary btn-sm" (click)="resetFilters()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Categories Table Card -->
      <div class="fin-card mt-20">
        <div class="table-responsive">
          <table class="fin-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Theme Accent</th>
                <th>Type</th>
                <th>Status</th>
                <th>Created Date</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (loading) {
                <tr>
                  <td colspan="6" class="text-center py-24 text-muted">
                    Loading categories...
                  </td>
                </tr>
              } @else if (filteredCategories.length > 0) {
                @for (cat of filteredCategories; track cat.id) {
                  <tr>
                    <td class="cell-main">
                      <div class="cat-pill-row">
                        <span class="cat-avatar"
                              [style.background-color]="getTint(cat.color || '#1a73e8')"
                              [style.color]="cat.color || '#1a73e8'"
                              [innerHTML]="getCategoryIcon(cat.name, cat.type)">
                        </span>
                        <span class="cat-title">{{ cat.name }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="color-indicator-row">
                        <span class="color-bubble" [style.background-color]="cat.color || '#1a73e8'"></span>
                        <span class="color-hex">{{ cat.color || '#1a73e8' }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="badge" [class.badge-income]="cat.type === 'INCOME'" [class.badge-expense]="cat.type === 'EXPENSE'">
                        {{ cat.type === 'INCOME' ? 'Income' : 'Expense' }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [class.badge-success]="cat.active" [class.badge-neutral]="!cat.active">
                        {{ cat.active ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="cell-muted">{{ formatDate(cat.createdAt) }}</td>
                    <td class="text-right">
                      <div class="row-actions">
                        <button type="button"
                                class="btn-action-icon"
                                (click)="openEditModal(cat)"
                                title="Edit Category">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button type="button"
                                class="btn-action-icon text-danger"
                                (click)="deleteCategory(cat)"
                                title="Deactivate / Delete Category">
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
                  <td colspan="6">
                    <div class="empty-state">
                      <div class="empty-icon">📁</div>
                      <h4 class="empty-title">No categories found</h4>
                      <p class="empty-desc">Create your first custom income or expense category with custom color styling.</p>
                      <button type="button" class="btn btn-primary btn-sm" (click)="openAddModal()">Add Category</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Category Modal -->
      @if (showModal) {
        <div class="modal-backdrop" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header" [style.border-bottom-color]="categoryForm.value.color || '#1a73e8'">
              <div class="modal-title-with-color">
                <span class="modal-color-dot" [style.background-color]="categoryForm.value.color || '#1a73e8'"></span>
                <h3 class="modal-title">{{ editingCategory ? 'Edit Category' : 'Add New Category' }}</h3>
              </div>
              <button type="button" class="btn-icon" (click)="closeModal()" aria-label="Close">✕</button>
            </div>

            <form [formGroup]="categoryForm" (ngSubmit)="saveCategory()" novalidate class="modal-body">
              <!-- Name -->
              <div class="form-group">
                <label class="form-label">Category Name <span class="required-star">*</span></label>
                <input type="text"
                       placeholder="e.g. Groceries, Freelance, SaaS Subscriptions"
                       class="form-control"
                       [class.is-invalid]="categoryForm.get('name')?.touched && categoryForm.get('name')?.invalid"
                       formControlName="name"
                       autofocus>
                @if (categoryForm.get('name')?.touched && categoryForm.get('name')?.errors) {
                  <span class="field-error">
                    @if (categoryForm.get('name')?.errors?.['required']) { Category name is required }
                    @else if (categoryForm.get('name')?.errors?.['minlength']) { Minimum 2 characters required }
                    @else if (categoryForm.get('name')?.errors?.['maxlength']) { Maximum 50 characters allowed }
                  </span>
                }
              </div>

              <!-- Type Switcher -->
              <div class="form-group">
                <label class="form-label">Category Type <span class="required-star">*</span></label>
                <div class="type-segmented-control">
                  <button type="button"
                          class="type-btn"
                          [class.active]="categoryForm.value.type === 'EXPENSE'"
                          (click)="categoryForm.patchValue({ type: 'EXPENSE' })">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
                      <polyline points="17 18 23 18 23 12"></polyline>
                    </svg>
                    <span>Expense</span>
                  </button>

                  <button type="button"
                          class="type-btn"
                          [class.active]="categoryForm.value.type === 'INCOME'"
                          (click)="categoryForm.patchValue({ type: 'INCOME' })">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                      <polyline points="17 6 23 6 23 12"></polyline>
                    </svg>
                    <span>Income</span>
                  </button>
                </div>
              </div>

              <!-- Custom Color Selection -->
              <div class="form-group">
                <label class="form-label">Category Accent Color</label>
                <div class="swatches-grid">
                  @for (c of presetColors; track c) {
                    <button type="button"
                            class="color-swatch"
                            [style.background-color]="c"
                            [class.selected]="categoryForm.value.color === c"
                            (click)="categoryForm.patchValue({ color: c })"
                            [title]="c">
                      @if (categoryForm.value.color === c) {
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      }
                    </button>
                  }
                </div>

                <div class="custom-color-row mt-10">
                  <input type="color"
                         class="native-color-picker"
                         [value]="categoryForm.value.color || '#1a73e8'"
                         (input)="onColorPickerChange($event)">
                  <input type="text"
                         class="form-control hex-input"
                         formControlName="color"
                         placeholder="#1a73e8">
                  <div class="color-preview-badge"
                       [style.background-color]="getTint(categoryForm.value.color || '#1a73e8')"
                       [style.color]="categoryForm.value.color || '#1a73e8'">
                    Preview Badge
                  </div>
                </div>
              </div>

              <!-- Active Status (Only for edit) -->
              @if (editingCategory) {
                <div class="form-group">
                  <label class="checkbox-label">
                    <input type="checkbox" formControlName="active">
                    <span>Active Category (available for transactions & budgets)</span>
                  </label>
                </div>
              }

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="categoryForm.invalid || saving">
                  {{ saving ? 'Saving...' : (editingCategory ? 'Update Category' : 'Create Category') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .categories-page {
      display: flex;
      flex-direction: column;
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }

    .stat-card {
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-lbl {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .stat-val {
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .mt-20 {
      margin-top: 20px;
    }

    .mt-10 {
      margin-top: 10px;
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
      min-width: 220px;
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

    .filter-select {
      height: 38px;
      width: auto;
      min-width: 140px;
      font-size: 0.84rem;
    }

    .cat-pill-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .cat-avatar {
      width: 34px;
      height: 34px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform var(--transition-fast);
    }

    .cat-avatar:hover {
      transform: scale(1.05);
    }

    .cat-title {
      font-weight: 600;
      color: var(--text-main);
    }

    .color-indicator-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .color-bubble {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    }

    .color-hex {
      font-size: 0.8rem;
      font-family: monospace;
      color: var(--text-muted);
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

    .type-segmented-control {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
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

    .modal-title-with-color {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .modal-color-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      display: inline-block;
    }

    .swatches-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 10px;
      margin-top: 6px;
    }

    .color-swatch {
      height: 32px;
      border-radius: var(--radius-sm);
      border: 2px solid transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform var(--transition-fast), border-color var(--transition-fast);
    }

    .color-swatch:hover {
      transform: scale(1.08);
    }

    .color-swatch.selected {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px var(--brand-primary);
    }

    .custom-color-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .native-color-picker {
      width: 38px;
      height: 38px;
      padding: 0;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-sm);
      cursor: pointer;
      background: none;
    }

    .hex-input {
      width: 120px;
      font-family: monospace;
      font-size: 0.86rem;
      height: 38px;
    }

    .color-preview-badge {
      padding: 6px 14px;
      border-radius: var(--radius-full);
      font-size: 0.8rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.84rem;
      color: var(--text-secondary);
      cursor: pointer;
    }

    .py-24 {
      padding-top: 24px;
      padding-bottom: 24px;
    }

    .text-center {
      text-align: center;
    }

    @media (max-width: 900px) {
      .stats-row {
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
      .filter-select {
        flex: 1;
        min-width: 120px;
      }
    }

    @media (max-width: 600px) {
      .stats-row {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .filter-group {
        flex-direction: column;
        align-items: stretch;
      }
      .filter-select {
        width: 100%;
      }
      .swatches-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }
  `]
})
export class CategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  public categories: CategoryResponse[] = [];
  public filteredCategories: CategoryResponse[] = [];
  public loading = false;
  public saving = false;

  // Preset Colors Palette
  public presetColors: string[] = [
    '#1a73e8', // Google Blue
    '#10b981', // Emerald Green
    '#ea4335', // Google Red
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#06b6d4', // Cyan
    '#f97316', // Orange
    '#14b8a6', // Teal
    '#6366f1', // Indigo
    '#64748b', // Slate
    '#d946ef'  // Magenta
  ];

  // Filters
  public searchQuery = '';
  public selectedTypeFilter: CategoryType | null = null;
  public selectedActiveFilter: boolean | null = null;

  // Modal State
  public showModal = false;
  public editingCategory: CategoryResponse | null = null;
  public categoryForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  private initForm(): void {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      type: ['EXPENSE' as CategoryType, Validators.required],
      color: ['#1a73e8'],
      active: [true]
    });
  }

  public loadCategories(): void {
    this.loading = true;
    const type = this.selectedTypeFilter || undefined;
    const activeOnly = this.selectedActiveFilter === true ? true : undefined;

    this.categoryService.getCategories(type, activeOnly).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS' && res.response) {
          let list = res.response;
          if (this.selectedActiveFilter === false) {
            list = list.filter(c => !c.active);
          }
          this.categories = list;
          this.applyLocalFilters();
        }
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err?.error?.message || 'Failed to load categories.');
      }
    });
  }

  public applyLocalFilters(): void {
    let result = [...this.categories];
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q));
    }
    this.filteredCategories = result;
  }

  public resetFilters(): void {
    this.searchQuery = '';
    this.selectedTypeFilter = null;
    this.selectedActiveFilter = null;
    this.loadCategories();
  }

  get incomeCount(): number {
    return this.categories.filter(c => c.type === 'INCOME').length;
  }

  get expenseCount(): number {
    return this.categories.filter(c => c.type === 'EXPENSE').length;
  }

  get activeCount(): number {
    return this.categories.filter(c => c.active).length;
  }

  public openAddModal(): void {
    this.editingCategory = null;
    this.categoryForm.reset({
      name: '',
      type: 'EXPENSE',
      color: '#1a73e8',
      active: true
    });
    this.showModal = true;
  }

  public openEditModal(cat: CategoryResponse): void {
    this.editingCategory = cat;
    this.categoryForm.patchValue({
      name: cat.name,
      type: cat.type,
      color: cat.color || '#1a73e8',
      active: cat.active
    });
    this.showModal = true;
  }

  public onColorPickerChange(e: Event): void {
    const val = (e.target as HTMLInputElement).value;
    this.categoryForm.patchValue({ color: val });
  }

  public closeModal(): void {
    this.showModal = false;
    this.editingCategory = null;
  }

  public saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const val = this.categoryForm.value;
    const req: CategoryRequest = {
      name: val.name.trim(),
      type: val.type,
      color: val.color || '#1a73e8',
      active: val.active ?? true
    };

    if (this.editingCategory) {
      this.categoryService.updateCategory(this.editingCategory.id, req).subscribe({
        next: (res) => {
          this.saving = false;
          this.toast.success(res.message || 'Category updated successfully!');
          this.closeModal();
          this.loadCategories();
        },
        error: (err) => {
          this.saving = false;
          this.toast.error(err?.error?.message || 'Failed to update category.');
        }
      });
    } else {
      this.categoryService.createCategory(req).subscribe({
        next: (res) => {
          this.saving = false;
          this.toast.success(res.message || 'Category created successfully!');
          this.closeModal();
          this.loadCategories();
        },
        error: (err) => {
          this.saving = false;
          this.toast.error(err?.error?.message || 'Failed to create category.');
        }
      });
    }
  }

  public deleteCategory(cat: CategoryResponse): void {
    if (confirm(`Are you sure you want to deactivate category "${cat.name}"? Existing transactions will be preserved.`)) {
      this.categoryService.deleteCategory(cat.id).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Category deactivated successfully.');
          this.loadCategories();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to delete category.');
        }
      });
    }
  }

  public formatDate(dtStr?: string): string {
    if (!dtStr) return '—';
    return new Date(dtStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  public getTint(hexColor: string): string {
    return hexColor + '18';
  }

  public getCategoryIcon(name?: string, type?: CategoryType): string {
    const n = (name || '').toLowerCase();
    if (n.includes('salary') || n.includes('income')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>`;
    }
    if (n.includes('food') || n.includes('dining') || n.includes('groceries')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path></svg>`;
    }
    if (n.includes('shopping')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>`;
    }
    if (n.includes('travel') || n.includes('transport')) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`;
  }
}
