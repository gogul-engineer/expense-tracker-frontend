import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SpendingLimitService } from '../../core/services/spending-limit.service';
import { StorageService } from '../../core/services/storage.service';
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
          <p class="page-subtitle">Configure spending limits, threshold alerts, and monthly overrides to safeguard your financial health.</p>
        </div>
      </div>

      <!-- Real-time Banner -->
      <app-spending-limit-banner [status]="status"></app-spending-limit-banner>

      <!-- Forms Grid -->
      <div class="config-grid">
        <!-- Default Monthly Limit Form -->
        <div class="fin-card">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Default Monthly Spending Limit</h3>
              <p class="card-clean-sub">Applies automatically to all standard months.</p>
            </div>
          </div>

          <form [formGroup]="defaultLimitForm" (ngSubmit)="saveDefaultLimit()">
            <div class="form-group">
              <label class="form-label">Monthly Limit ({{ storage.currency() }})</label>
              <input type="number"
                     step="0.01"
                     min="1"
                     placeholder="e.g. 50000"
                     class="form-control"
                     formControlName="defaultMonthlyLimit">
            </div>

            <div class="form-group">
              <label class="form-label">Warning Alert Threshold (%)</label>
              <input type="number"
                     step="1"
                     min="10"
                     max="99"
                     placeholder="80"
                     class="form-control"
                     formControlName="warningThresholdPercent">
              <small class="form-hint">You will be alerted when expenses reach this percentage.</small>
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
              <p class="card-clean-sub">Set a customized budget for holiday, vacation, or festival months.</p>
            </div>
          </div>

          <form [formGroup]="overrideForm" (ngSubmit)="saveMonthlyOverride()">
            <div class="form-group">
              <label class="form-label">Select Month</label>
              <input type="month"
                     class="form-control"
                     formControlName="limitMonth">
            </div>

            <div class="form-group">
              <label class="form-label">Override Limit Amount ({{ storage.currency() }})</label>
              <input type="number"
                     step="0.01"
                     min="1"
                     placeholder="e.g. 75000"
                     class="form-control"
                     formControlName="limitAmount">
            </div>

            <div class="form-group">
              <label class="form-label">Warning Alert Threshold (%)</label>
              <input type="number"
                     step="1"
                     min="10"
                     max="99"
                     placeholder="85"
                     class="form-control"
                     formControlName="warningThresholdPercent">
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

    .config-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .card-header-clean {
      margin-bottom: 20px;
    }

    .card-clean-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .card-clean-sub {
      font-size: 0.82rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .form-hint {
      display: block;
      font-size: 0.76rem;
      color: var(--text-muted);
      margin-top: 4px;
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
      }
    });
  }

  public saveDefaultLimit(): void {
    if (this.defaultLimitForm.invalid) return;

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
        }
      },
      error: () => this.savingDefault = false
    });
  }

  public saveMonthlyOverride(): void {
    if (this.overrideForm.invalid) return;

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
        }
      },
      error: () => this.savingOverride = false
    });
  }
}
