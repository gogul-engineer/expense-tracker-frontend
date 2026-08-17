import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpendingLimitStatusResponse } from '../../../core/models/spending-limit.models';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-spending-limit-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (status && status.configuredLimit > 0) {
      <div class="limit-banner"
           [class.warning]="status.warningTriggered && !status.limitReached"
           [class.danger]="status.limitReached || status.limitExceeded">
        <div class="banner-main">
          <div class="banner-icon-text">
            <div class="banner-icon">
              @if (status.limitExceeded || status.limitReached) {
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              } @else if (status.warningTriggered) {
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              } @else {
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              }
            </div>

            <div>
              <div class="banner-title-row">
                <h4 class="banner-title">Monthly Spending Limit Status</h4>
                <span class="badge"
                      [class.badge-danger]="status.limitReached || status.limitExceeded"
                      [class.badge-warning]="status.warningTriggered && !status.limitReached"
                      [class.badge-success]="!status.warningTriggered">
                  {{ status.percentageUsed }}% Used
                </span>
              </div>
              <p class="banner-message">{{ status.statusMessage }}</p>
            </div>
          </div>

          <div class="banner-stats">
            <div class="stat-item">
              <span class="stat-lbl">Limit:</span>
              <span class="stat-val">{{ storage.currency() }}{{ status.configuredLimit }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-lbl">Spent:</span>
              <span class="stat-val spent">{{ storage.currency() }}{{ status.totalSpent }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-lbl">Remaining:</span>
              <span class="stat-val remaining">{{ storage.currency() }}{{ status.remainingAmount }}</span>
            </div>
          </div>
        </div>

        <!-- Progress Track -->
        <div class="progress-track">
          <div class="progress-bar"
               [style.width.%]="getProgressWidth(status.percentageUsed)"
               [class.progress-danger]="status.limitReached || status.limitExceeded"
               [class.progress-warning]="status.warningTriggered && !status.limitReached">
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .limit-banner {
      background: var(--bg-surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-card);
      box-shadow: var(--shadow-card);
      padding: 18px 24px;
      margin-bottom: 24px;
      position: relative;
      overflow: hidden;
      border-left: 5px solid var(--color-success);
    }

    .limit-banner.warning {
      border-left-color: var(--color-warning);
      background: #fffdf5;
    }

    .limit-banner.danger {
      border-left-color: var(--color-danger);
      background: #fffafa;
    }

    .banner-main {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .banner-icon-text {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .banner-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: #ecfdf5;
      color: #059669;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .warning .banner-icon {
      background: #fffbeb;
      color: #d97706;
    }

    .danger .banner-icon {
      background: #fef2f2;
      color: #dc2626;
    }

    .banner-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .banner-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .banner-message {
      font-size: 0.84rem;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .banner-stats {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
    }

    .stat-lbl {
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
    }

    .stat-val {
      font-size: 1rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .stat-val.spent {
      color: var(--color-danger);
    }

    .stat-val.remaining {
      color: var(--color-success);
    }

    .progress-track {
      height: 7px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
    }

    .progress-bar {
      height: 100%;
      background: var(--color-success);
      border-radius: 999px;
      transition: width 0.4s ease;
    }

    .progress-bar.progress-warning {
      background: var(--color-warning);
    }

    .progress-bar.progress-danger {
      background: var(--color-danger);
    }
  `]
})
export class SpendingLimitBannerComponent {
  public storage = inject(StorageService);

  @Input() status: SpendingLimitStatusResponse | null = null;

  public getProgressWidth(percent: number): number {
    return Math.min(Math.max(percent || 0, 0), 100);
  }
}
