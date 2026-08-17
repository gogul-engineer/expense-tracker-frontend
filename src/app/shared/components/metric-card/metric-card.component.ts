import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="metric-card" [ngClass]="type">
      <div class="metric-body">
        <div class="metric-content">
          <span class="metric-label">{{ label }}</span>
          <div class="metric-value">
            <span class="currency-prefix" *ngIf="isAmount">{{ storage.currency() }}</span>
            <span class="value-number">{{ formatValue(value) }}</span>
          </div>
          <div class="metric-trend" [ngClass]="trendType">
            <span class="trend-icon" *ngIf="trendIcon" [innerHTML]="trendIcon"></span>
            <span>{{ trendText }}</span>
          </div>
        </div>

        <div class="metric-icon-box" [innerHTML]="icon"></div>
      </div>
    </div>
  `,
  styles: [`
    .metric-card {
      background: var(--bg-surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-card);
      box-shadow: var(--shadow-card);
      padding: 22px 24px;
      position: relative;
      overflow: hidden;
      transition: all 0.25s ease;
    }

    .metric-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #f8c050, #d97706);
      opacity: 0.8;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-card-hover);
    }

    .metric-body {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .metric-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .metric-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: capitalize;
    }

    .metric-value {
      font-size: 1.65rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: baseline;
      gap: 3px;
      letter-spacing: -0.03em;
    }

    .currency-prefix {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .metric-trend {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.78rem;
      font-weight: 700;
      margin-top: 6px;
    }

    .metric-trend.positive {
      color: var(--color-success);
    }

    .metric-trend.negative {
      color: var(--color-danger);
    }

    .metric-trend.neutral {
      color: var(--color-success);
    }

    .metric-icon-box {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: #fdf6e7;
      color: #b45309;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: inset 0 0 0 1px rgba(248, 192, 80, 0.2);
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
  @Input() trendIcon: string = '';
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
