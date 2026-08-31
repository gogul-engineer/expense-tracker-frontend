import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { SpendingLimitService } from '../../core/services/spending-limit.service';
import { StorageService } from '../../core/services/storage.service';
import { DashboardResponse } from '../../core/models/dashboard.models';
import { SpendingLimitStatusResponse } from '../../core/models/spending-limit.models';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { SpendingLimitBannerComponent } from '../../shared/components/spending-limit-banner/spending-limit-banner.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MetricCardComponent,
    SpendingLimitBannerComponent
  ],
  template: `
    <div class="dashboard-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Dashboard</span>
      </div>

      <!-- Page Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Dashboard Overview</h1>
          <p class="page-subtitle">Track and manage all your income, expenses, and AI-guided budgets.</p>
        </div>
        <div class="header-actions">
          <a routerLink="/transactions" class="btn btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Transaction
          </a>
        </div>
      </div>

      <!-- Real-Time Spending Limit Alert Banner -->
      <app-spending-limit-banner [status]="limitStatus"></app-spending-limit-banner>

      <!-- 4 Top Metric Cards (Matches Screenshot) -->
      <div class="metrics-grid">
        <app-metric-card
          label="Income"
          [value]="dashboardData?.totalIncome || 0"
          [isAmount]="true"
          trendText="+8.2%"
          trendType="positive"
          type="income"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='2' y='5' width='20' height='14' rx='2'></rect><line x1='2' y1='10' x2='22' y2='10'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Expenses"
          [value]="dashboardData?.totalExpense || 0"
          [isAmount]="true"
          trendText="-5.8%"
          trendType="negative"
          type="expense"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'></path><polyline points='14 2 14 8 20 8'></polyline><line x1='16' y1='13' x2='8' y2='13'></line><line x1='16' y1='17' x2='8' y2='17'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Balance"
          [value]="dashboardData?.netBalance || 0"
          [isAmount]="true"
          trendText="Healthy"
          trendType="positive"
          type="balance"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='1' y='4' width='22' height='16' rx='2' ry='2'></rect><line x1='1' y1='10' x2='23' y2='10'></line></svg>">
        </app-metric-card>

        <app-metric-card
          label="Transactions"
          [value]="dashboardData?.recentTransactions?.length || 0"
          [isAmount]="false"
          trendText="This Month"
          trendType="neutral"
          type="transactions"
          icon="<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='17 1 21 5 17 9'></polyline><path d='M3 11V9a4 4 0 0 1 4-4h14'></path><polyline points='7 23 3 19 7 15'></polyline><path d='M21 13v2a4 4 0 0 1-4 4H3'></path></svg>">
        </app-metric-card>
      </div>

      <!-- Charts & Visual Summaries Grid -->
      <div class="analytics-row">
        <!-- 6-Month Cashflow Trend -->
        <div class="fin-card flex-2">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Monthly Cashflow Trends</h3>
              <p class="card-clean-sub">Income vs Expenses over the last 6 months</p>
            </div>
          </div>

          <div class="trend-chart-container">
            @if (dashboardData?.monthlyTrends?.length) {
              <div class="bar-chart">
                @for (trend of dashboardData?.monthlyTrends; track trend.month) {
                  <div class="chart-col">
                    <div class="bars-pair">
                      <div class="bar-fill income-bar"
                           [style.height.%]="getBarHeight(trend.income)"
                           [title]="'Income: ' + storage.currency() + trend.income">
                      </div>
                      <div class="bar-fill expense-bar"
                           [style.height.%]="getBarHeight(trend.expense)"
                           [title]="'Expense: ' + storage.currency() + trend.expense">
                      </div>
                    </div>
                    <span class="month-label">{{ formatMonth(trend.month) }}</span>
                  </div>
                }
              </div>
              <div class="chart-legend">
                <div class="legend-item">
                  <span class="legend-dot dot-income"></span>
                  <span>Income</span>
                </div>
                <div class="legend-item">
                  <span class="legend-dot dot-expense"></span>
                  <span>Expenses</span>
                </div>
              </div>
            } @else {
              <div class="empty-state">
                <p>No historical transactions recorded yet.</p>
              </div>
            }
          </div>
        </div>

        <!-- Expense Category Breakdown -->
        <div class="fin-card flex-1">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Expense by Category</h3>
              <p class="card-clean-sub">Top spending distribution</p>
            </div>
          </div>

          <div class="breakdown-list">
            @if (dashboardData?.expenseByCategory?.length) {
              @for (cat of dashboardData?.expenseByCategory; track cat.categoryId) {
                <div class="breakdown-item">
                  <div class="breakdown-info">
                    <span class="cat-name">{{ cat.categoryName }}</span>
                    <span class="cat-amount">{{ storage.currency() }}{{ cat.amount }} ({{ cat.percentage }}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-bar progress-expense" [style.width.%]="cat.percentage"></div>
                  </div>
                </div>
              }
            } @else {
              <div class="empty-state">
                <p>No expense data for this period.</p>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Recent Transactions Table Section (Matches Screenshot) -->
      <div class="fin-card mt-24">
        <div class="card-header-clean">
          <div>
            <h3 class="card-clean-title">Recent Transactions</h3>
            <p class="card-clean-sub">Your latest financial activity</p>
          </div>
          <a routerLink="/transactions" class="btn btn-secondary btn-sm">View All</a>
        </div>

        <div class="table-responsive">
          <table class="fin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @if (dashboardData?.recentTransactions?.length) {
                @for (tx of dashboardData?.recentTransactions; track tx.id) {
                  <tr>
                    <td class="cell-date">{{ tx.transactionDate }}</td>
                    <td class="cell-category">
                      <div class="cat-pill">
                        <span class="cat-icon">📁</span>
                        <span>{{ tx.categoryName }}</span>
                      </div>
                    </td>
                    <td class="cell-desc">{{ tx.description || '—' }}</td>
                    <td class="cell-amount" [class.amount-income]="tx.type === 'INCOME'" [class.amount-expense]="tx.type === 'EXPENSE'">
                      {{ tx.type === 'INCOME' ? '+' : '-' }} {{ storage.currency() }}{{ tx.amount }}
                    </td>
                    <td>
                      <span class="badge" [class.badge-income]="tx.type === 'INCOME'" [class.badge-expense]="tx.type === 'EXPENSE'">
                        {{ tx.type }}
                      </span>
                    </td>
                    <td>
                      <span class="badge badge-success">Completed</span>
                    </td>
                  </tr>
                }
              } @else {
                <tr>
                  <td colspan="6" class="text-center py-20 text-muted">
                    No transactions yet. Click "+ Add Transaction" above to record your first entry.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      display: flex;
      flex-direction: column;
    }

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
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 24px;
    }

    .analytics-row {
      display: flex;
      gap: 24px;
    }

    .flex-2 {
      flex: 2;
    }

    .flex-1 {
      flex: 1;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .card-header-clean {
      display: flex;
      justify-content: space-between;
      align-items: center;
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

    .trend-chart-container {
      height: 240px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .bar-chart {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      height: 190px;
      padding-top: 20px;
    }

    .chart-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      flex: 1;
    }

    .bars-pair {
      display: flex;
      gap: 6px;
      align-items: flex-end;
      height: 140px;
    }

    .bar-fill {
      width: 16px;
      border-radius: 4px 4px 0 0;
      min-height: 4px;
      transition: height 0.4s ease;
    }

    .income-bar {
      background-color: var(--color-success);
    }

    .expense-bar {
      background-color: #f87171;
    }

    .month-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .chart-legend {
      display: flex;
      gap: 18px;
      justify-content: center;
      margin-top: 10px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: var(--text-secondary);
      font-weight: 600;
    }

    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .dot-income {
      background-color: var(--color-success);
    }

    .dot-expense {
      background-color: #f87171;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .breakdown-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .breakdown-info {
      display: flex;
      justify-content: space-between;
      font-size: 0.84rem;
      font-weight: 600;
    }

    .cat-amount {
      color: var(--text-muted);
    }

    .progress-expense {
      background-color: #f59e0b;
    }

    .table-responsive {
      overflow-x: auto;
    }

    .fin-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }

    .fin-table th {
      text-align: left;
      padding: 12px 16px;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-light);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .fin-table td {
      padding: 16px;
      border-bottom: 1px solid var(--border-card);
      vertical-align: middle;
    }

    .cell-date {
      color: var(--text-muted);
      font-size: 0.82rem;
    }

    .cat-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      color: var(--text-main);
    }

    .cell-desc {
      color: var(--text-secondary);
    }

    .cell-amount {
      font-weight: 800;
      font-size: 0.95rem;
    }

    .amount-income {
      color: var(--color-success);
    }

    .amount-expense {
      color: var(--color-danger);
    }

    .empty-state {
      padding: 36px 0;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.88rem;
    }

    .btn-sm {
      padding: 6px 14px;
      font-size: 0.82rem;
    }

    @media (max-width: 1200px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .analytics-row {
        flex-direction: column;
      }
    }

    @media (max-width: 640px) {
      .metrics-grid {
        grid-template-columns: 1fr;
        gap: 14px;
      }
      .bar-fill {
        width: 12px;
      }
      .bars-pair {
        gap: 3px;
      }
      .month-label {
        font-size: 0.7rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private spendingLimitService = inject(SpendingLimitService);
  public storage = inject(StorageService);

  public dashboardData: DashboardResponse | null = null;
  public limitStatus: SpendingLimitStatusResponse | null = null;

  ngOnInit(): void {
    this.loadDashboard();
    this.loadLimitStatus();
  }

  public loadDashboard(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.dashboardData = res.response;
        }
      }
    });
  }

  public loadLimitStatus(): void {
    this.spendingLimitService.getStatus().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.limitStatus = res.response;
        }
      }
    });
  }

  public getBarHeight(val: number): number {
    const max = 100000;
    return Math.min(Math.max((val / max) * 100, 8), 100);
  }

  public formatMonth(ym: string): string {
    if (!ym) return '';
    const parts = ym.split('-');
    if (parts.length < 2) return ym;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    return date.toLocaleString('default', { month: 'short' });
  }
}
