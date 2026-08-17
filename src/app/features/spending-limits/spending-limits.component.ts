import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SpendingLimitService } from '../../core/services/spending-limit.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { SpendingLimitStatusResponse } from '../../core/models/spending-limit.models';
import { SpendingLimitBannerComponent } from '../../shared/components/spending-limit-banner/spending-limit-banner.component';

@Component({
  selector: 'app-spending-limits',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SpendingLimitBannerComponent],
  template: `
    <div class="spending-limits-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Spending Limits</span>
      </div>

      <!-- Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Spending Limits & Real-Time Alerts</h1>
          <p class="page-subtitle">Configure global spending thresholds, automated budget breach alerts, and monthly overrides.</p>
        </div>
      </div>

      <!-- Real-time Banner -->
      <app-spending-limit-banner [status]="status"></app-spending-limit-banner>

      <!-- Forms Grid -->
      <div class="config-grid mt-24">
        <!-- Default Monthly Limit Form -->
        <div class="fin-card">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Default Monthly Spending Limit</h3>
              <p class="card-clean-sub">Applies automatically to all standard months without individual overrides.</p>
            </div>
          </div>

          <form [formGroup]="defaultLimitForm" (ngSubmit)="saveDefaultLimit()" novalidate>
            <div class="form-group">
              <label class="form-label">Monthly Limit ({{ storage.currency() }}) <span class="required-star">*</span></label>
              <input type="number"
                     step="0.01"
                     min="1"
                     placeholder="e.g. 50000"
                     class="form-control"
                     [class.is-invalid]="defaultLimitForm.get('defaultMonthlyLimit')?.touched && defaultLimitForm.get('defaultMonthlyLimit')?.invalid"
                     formControlName="defaultMonthlyLimit">
              @if (defaultLimitForm.get('defaultMonthlyLimit')?.touched && defaultLimitForm.get('defaultMonthlyLimit')?.errors) {
                <span class="field-error">Monthly limit must be at least {{ storage.currency() }}1.00</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Warning Alert Threshold (%) <span class="required-star">*</span></label>
              <input type="number"
                     step="1"
                     min="10"
                     max="99"
                     placeholder="80"
                     class="form-control"
                     [class.is-invalid]="defaultLimitForm.get('warningThresholdPercent')?.touched && defaultLimitForm.get('warningThresholdPercent')?.invalid"
                     formControlName="warningThresholdPercent">
              @if (defaultLimitForm.get('warningThresholdPercent')?.touched && defaultLimitForm.get('warningThresholdPercent')?.errors) {
                <span class="field-error">Threshold must be between 10% and 99%</span>
              }
              <small class="form-hint">You will receive alert warnings when monthly spending reaches this percentage.</small>
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="defaultLimitForm.invalid || savingDefault">
              {{ savingDefault ? 'Saving...' : 'Save Default Limit' }}
            </button>
          </form>
        </div>

        <!-- Monthly Override Limit Form -->
        <div class="fin-card">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Special Month Override</h3>
              <p class="card-clean-sub">Set a customized spending ceiling for festive, vacation, or high-expense months.</p>
            </div>
          </div>

          <form [formGroup]="overrideForm" (ngSubmit)="saveMonthlyOverride()" novalidate>
            <div class="form-group">
              <label class="form-label">Select Month <span class="required-star">*</span></label>
              <input type="month"
                     class="form-control"
                     [class.is-invalid]="overrideForm.get('limitMonth')?.touched && overrideForm.get('limitMonth')?.invalid"
                     formControlName="limitMonth">
              @if (overrideForm.get('limitMonth')?.touched && overrideForm.get('limitMonth')?.errors) {
                <span class="field-error">Month selection is required</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Override Limit Amount ({{ storage.currency() }}) <span class="required-star">*</span></label>
              <input type="number"
                     step="0.01"
                     min="1"
                     placeholder="e.g. 75000"
                     class="form-control"
                     [class.is-invalid]="overrideForm.get('limitAmount')?.touched && overrideForm.get('limitAmount')?.invalid"
                     formControlName="limitAmount">
              @if (overrideForm.get('limitAmount')?.touched && overrideForm.get('limitAmount')?.errors) {
                <span class="field-error">Override amount must be at least {{ storage.currency() }}1.00</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Warning Alert Threshold (%)</label>
              <input type="number"
                     step="1"
                     min="10"
                     max="99"
                     placeholder="85"
                     class="form-control"
                     [class.is-invalid]="overrideForm.get('warningThresholdPercent')?.touched && overrideForm.get('warningThresholdPercent')?.invalid"
                     formControlName="warningThresholdPercent">
              @if (overrideForm.get('warningThresholdPercent')?.touched && overrideForm.get('warningThresholdPercent')?.errors) {
                <span class="field-error">Threshold must be between 10% and 99%</span>
              }
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="overrideForm.invalid || savingOverride">
              {{ savingOverride ? 'Saving...' : 'Save Month Override' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .spending-limits-page {
      display: flex;
      flex-direction: column;
    }

    .config-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    @media (max-width: 900px) {
      .config-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SpendingLimitsComponent implements OnInit {
  private spendingLimitService = inject(SpendingLimitService);
  private fb = inject(FormBuilder);
  public storage = inject(StorageService);
  private toast = inject(ToastService);

  public status: SpendingLimitStatusResponse | null = null;
  public defaultLimitForm!: FormGroup;
  public overrideForm!: FormGroup;

  public savingDefault = false;
  public savingOverride = false;

  ngOnInit(): void {
    const currentMonthStr = new Date().toISOString().slice(0, 7);

    this.defaultLimitForm = this.fb.group({
      defaultMonthlyLimit: [50000, [Validators.required, Validators.min(1)]],
      warningThresholdPercent: [80, [Validators.required, Validators.min(10), Validators.max(99)]]
    });

    this.overrideForm = this.fb.group({
      limitMonth: [currentMonthStr, Validators.required],
      limitAmount: [65000, [Validators.required, Validators.min(1)]],
      warningThresholdPercent: [85, [Validators.min(10), Validators.max(99)]]
    });

    this.loadStatus();
  }

  public loadStatus(): void {
    this.spendingLimitService.getStatus().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.status = res.response;
          if (res.response.configuredLimit > 0 && !res.response.isOverride) {
            this.defaultLimitForm.patchValue({
              defaultMonthlyLimit: res.response.configuredLimit,
              warningThresholdPercent: res.response.warningThresholdPercent
            });
          }
        }
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Failed to load limit status.');
      }
    });
  }

  public saveDefaultLimit(): void {
    if (this.defaultLimitForm.invalid) {
      this.defaultLimitForm.markAllAsTouched();
      return;
    }

    this.savingDefault = true;
    const val = this.defaultLimitForm.value;

    this.spendingLimitService.setDefaultLimit({
      defaultMonthlyLimit: Number(val.defaultMonthlyLimit),
      warningThresholdPercent: Number(val.warningThresholdPercent)
    }).subscribe({
      next: (res) => {
        this.savingDefault = false;
        if (res.status === 'SUCCESS') {
          this.status = res.response;
          this.toast.success(res.message || 'Default spending limit updated!');
        }
      },
      error: (err) => {
        this.savingDefault = false;
        this.toast.error(err?.error?.message || 'Failed to update spending limit.');
      }
    });
  }

  public saveMonthlyOverride(): void {
    if (this.overrideForm.invalid) {
      this.overrideForm.markAllAsTouched();
      return;
    }

    this.savingOverride = true;
    const val = this.overrideForm.value;

    this.spendingLimitService.setMonthlyOverride({
      limitMonth: `${val.limitMonth}-01`,
      limitAmount: Number(val.limitAmount),
      warningThresholdPercent: Number(val.warningThresholdPercent || 80)
    }).subscribe({
      next: (res) => {
        this.savingOverride = false;
        if (res.status === 'SUCCESS') {
          this.status = res.response;
          this.toast.success(res.message || 'Monthly limit override saved!');
        }
      },
      error: (err) => {
        this.savingOverride = false;
        this.toast.error(err?.error?.message || 'Failed to save monthly override.');
      }
    });
  }
}
