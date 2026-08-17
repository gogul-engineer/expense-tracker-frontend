import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { StorageService } from '../../core/services/storage.service';
import { DashboardResponse } from '../../core/models/dashboard.models';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="analytics-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Analytics</span>
      </div>

      <div class="page-header-row">
        <div>
          <h1 class="page-title">Financial Analytics & Trends</h1>
          <p class="page-subtitle">Deep dive into your monthly cash flows, category spending habits, and net savings.</p>
        </div>
      </div>

      <div class="analytics-cards-grid">
        <!-- Net Savings Rate Card -->
        <div class="fin-card stat-highlight-card">
          <span class="stat-highlight-lbl">Net Savings Ratio</span>
          <div class="ratio-circle">
            <span class="ratio-val">{{ getSavingsRate() }}%</span>
          </div>
          <p class="stat-highlight-desc">Percentage of total income retained after expenses.</p>
        </div>

        <!-- Income Breakdown -->
        <div class="fin-card">
          <h3 class="card-title">Income Sources</h3>
          <div class="cat-list">
            @for (cat of data?.incomeByCategory; track cat.categoryId) {
              <div class="cat-item">
                <div class="cat-header">
                  <span>{{ cat.categoryName }}</span>
                  <span class="cat-amt">{{ storage.currency() }}{{ cat.amount }} ({{ cat.percentage }}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-bar progress-income" [style.width.%]="cat.percentage"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Expense Breakdown -->
        <div class="fin-card">
          <h3 class="card-title">Expense Proportions</h3>
          <div class="cat-list">
            @for (cat of data?.expenseByCategory; track cat.categoryId) {
              <div class="cat-item">
                <div class="cat-header">
                  <span>{{ cat.categoryName }}</span>
                  <span class="cat-amt">{{ storage.currency() }}{{ cat.amount }} ({{ cat.percentage }}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-bar progress-expense" [style.width.%]="cat.percentage"></div>
                </div>
              </div>
            }
          </div>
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

    .analytics-cards-grid {
      display: grid;
      grid-template-columns: 280px 1fr 1fr;
      gap: 24px;
    }

    .stat-highlight-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      justify-content: center;
      padding: 32px 20px;
    }

    .stat-highlight-lbl {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 16px;
    }

    .ratio-circle {
      width: 110px;
      height: 110px;
      border-radius: 50%;
      background: #eff6ff;
      border: 8px solid #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .ratio-val {
      font-size: 1.65rem;
      font-weight: 800;
      color: #1e3a8a;
    }

    .stat-highlight-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .card-title {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 20px;
    }

    .cat-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .cat-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cat-header {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .progress-income {
      background-color: var(--color-success);
    }

    .progress-expense {
      background-color: #f87171;
    }

    @media (max-width: 1024px) {
      .analytics-cards-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  public storage = inject(StorageService);

  public data: DashboardResponse | null = null;

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS') this.data = res.response;
      }
    });
  }

  public getSavingsRate(): number {
    if (!this.data || !this.data.totalIncome || this.data.totalIncome <= 0) return 0;
    const net = this.data.netBalance > 0 ? this.data.netBalance : 0;
    return Math.round((net / this.data.totalIncome) * 100);
  }
}
