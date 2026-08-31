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
      <div class="fin-card limit-banner"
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
      padding: 16px 20px;
      margin-bottom: 24px;
      position: relative;
      overflow: hidden;
      border-left: 4px solid var(--color-success);
    }

    .limit-banner.warning {
      border-left-color: var(--color-warning);
      background: var(--color-warning-bg);
    }

    .limit-banner.danger {
      border-left-color: var(--color-danger);
      background: var(--color-danger-bg);
    }

    .banner-main {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .banner-icon-text {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .banner-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--color-success-bg);
      color: var(--color-success);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .warning .banner-icon {
      background: var(--color-warning-bg);
      color: var(--color-warning);
    }

    .danger .banner-icon {
      background: var(--color-danger-bg);
      color: var(--color-danger);
    }

    .banner-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .banner-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .banner-message {
      font-size: 0.82rem;
      color: var(--text-muted);
      margin-top: 1px;
    }

    .banner-stats {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
    }

    .stat-lbl {
      font-size: 0.7rem;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
    }

    .stat-val {
      font-size: 0.95rem;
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
      height: 6px;
    }

    @media (max-width: 640px) {
      .banner-main {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      .banner-stats {
        width: 100%;
        justify-content: space-between;
      }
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
