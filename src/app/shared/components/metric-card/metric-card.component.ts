import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fin-card metric-card" [ngClass]="type">
      <div class="metric-body">
        <div class="metric-content">
          <span class="metric-label">{{ label }}</span>
          <div class="metric-value">
            @if (isAmount) {
              <span class="currency-prefix">{{ storage.currency() }}</span>
            }
            <span class="value-number">{{ formatValue(value) }}</span>
          </div>
          @if (trendText) {
            <div class="metric-trend" [ngClass]="trendType">
              <span>{{ trendText }}</span>
            </div>
          }
        </div>

        <div class="metric-icon-box" [ngClass]="'icon-' + type">
          @switch (type) {
            @case ('income') {
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                <line x1="2" y1="10" x2="22" y2="10"></line>
              </svg>
            }
            @case ('expense') {
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
            }
            @case ('balance') {
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
            }
            @case ('transactions') {
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="17 1 21 5 17 9"></polyline>
                <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                <polyline points="7 23 3 19 7 15"></polyline>
                <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
              </svg>
            }
            @default {
              <span [innerHTML]="icon"></span>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .metric-card {
      padding: 18px 20px;
      transition: transform var(--transition-fast), box-shadow var(--transition-normal);
    }

    .metric-card:hover {
      transform: translateY(-2px);
    }

    .metric-body {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .metric-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .metric-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: capitalize;
    }

    .metric-value {
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: baseline;
      gap: 2px;
      letter-spacing: -0.02em;
    }

    .currency-prefix {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .metric-trend {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.74rem;
      font-weight: 700;
      margin-top: 4px;
    }

    .metric-trend.positive { color: var(--color-success); }
    .metric-trend.negative { color: var(--color-danger); }
    .metric-trend.neutral { color: var(--text-muted); }

    .metric-icon-box {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .metric-icon-box svg {
      width: 22px;
      height: 22px;
      display: block;
    }

    .icon-income {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }

    .icon-expense {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    .icon-balance {
      background: rgba(26, 115, 232, 0.15);
      color: #1a73e8;
    }

    .icon-transactions {
      background: rgba(6, 182, 212, 0.15);
      color: #06b6d4;
    }
  `]
})
export class MetricCardComponent {
  public storage = inject(StorageService);

  @Input() label: string = '';
  @Input() value: number = 0;
  @Input() isAmount: boolean = true;
  @Input() trendText: string = '';
  @Input() trendType: 'positive' | 'negative' | 'neutral' = 'neutral';
  @Input() icon: string = '';
  @Input() type: string = '';

  public formatValue(val: number): string {
    if (!this.isAmount) return val.toString();
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0
    }).format(val || 0);
  }
}
