import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { CategoryService } from '../../core/services/category.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionResponse, TransactionType } from '../../core/models/transaction.models';
import { CategoryResponse } from '../../core/models/category.models';

type TimeframeType = 'WEEK' | 'MONTH' | 'YEAR' | 'CUSTOM';
type ChartStyle = 'BAR' | 'DONUT' | 'TREND';
type CategoryFocus = 'ALL' | 'EXPENSE' | 'INCOME';

interface CategoryMetric {
  categoryId: number;
  categoryName: string;
  type: TransactionType;
  color: string;
  amount: number;
  percentage: number;
  count: number;
  avgPerTx: number;
}

interface DailyTrendPoint {
  date: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="analytics-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Analytics</span>
      </div>

      <!-- Page Header with Timeframe Summary -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Financial Intelligence & Analytics</h1>
          <p class="page-subtitle">Deep dive into your cash flows, category habits, and statistical velocity.</p>
        </div>
        <div class="timeframe-badge">
          <span class="pulse-dot"></span>
          <span>{{ formattedDateRange }}</span>
        </div>
      </div>

      <!-- Timeframe Filter Toolbar -->
      <div class="fin-card timeframe-toolbar mb-24">
        <div class="timeframe-mode-tabs">
          <button type="button"
                  class="tf-tab"
                  [class.active]="timeframe === 'WEEK'"
                  (click)="setTimeframe('WEEK')">
            Weekly
          </button>
          <button type="button"
                  class="tf-tab"
                  [class.active]="timeframe === 'MONTH'"
                  (click)="setTimeframe('MONTH')">
            Monthly
          </button>
          <button type="button"
                  class="tf-tab"
                  [class.active]="timeframe === 'YEAR'"
                  (click)="setTimeframe('YEAR')">
            Yearly
          </button>
          <button type="button"
                  class="tf-tab"
                  [class.active]="timeframe === 'CUSTOM'"
                  (click)="setTimeframe('CUSTOM')">
            Custom Range
          </button>
        </div>

        <!-- Dynamic Period Selectors -->
        <div class="timeframe-controls">
          @if (timeframe === 'WEEK') {
            <div class="selector-group">
              <button type="button" class="btn-step" (click)="stepWeek(-1)" title="Previous Week">‹</button>
              <span class="selector-label">Week {{ currentWeekNumber }} ({{ weekStart | date:'MMM d' }} - {{ weekEnd | date:'MMM d, y' }})</span>
              <button type="button" class="btn-step" (click)="stepWeek(1)" title="Next Week">›</button>
            </div>
          } @else if (timeframe === 'MONTH') {
            <div class="selector-group">
              <select class="form-control select-compact" [(ngModel)]="selectedMonth" (ngModelChange)="onMonthYearChange()">
                @for (m of months; track m.value) {
                  <option [value]="m.value">{{ m.name }}</option>
                }
              </select>
              <select class="form-control select-compact" [(ngModel)]="selectedYear" (ngModelChange)="onMonthYearChange()">
                @for (y of years; track y) {
                  <option [value]="y">{{ y }}</option>
                }
              </select>
            </div>
          } @else if (timeframe === 'YEAR') {
            <div class="selector-group">
              <select class="form-control select-compact" [(ngModel)]="selectedYear" (ngModelChange)="onYearChange()">
                @for (y of years; track y) {
                  <option [value]="y">{{ y }} Full Year</option>
                }
              </select>
            </div>
          } @else {
            <div class="selector-group custom-range-group">
              <div class="range-field">
                <span class="range-lbl">From:</span>
                <input type="date" class="form-control select-compact" [(ngModel)]="customStartDate" (change)="loadData()">
              </div>
              <div class="range-field">
                <span class="range-lbl">To:</span>
                <input type="date" class="form-control select-compact" [(ngModel)]="customEndDate" (change)="loadData()">
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Advanced Statistical KPIs Grid -->
      <div class="stats-grid mb-24">
        <!-- Total Transactions & Volume -->
        <div class="fin-card stat-box">
          <div class="stat-box-header">
            <span class="stat-box-lbl">Transactions Activity</span>
            <span class="badge badge-info">{{ totalTransactionsCount }} Total</span>
          </div>
          <div class="stat-box-val-row">
            <span class="stat-box-number">{{ totalTransactionsCount }}</span>
            <span class="stat-box-sub">entries</span>
          </div>
          <div class="stat-box-footer">
            <span class="text-success">{{ incomeTransactionsCount }} Income</span>
            <span class="bullet-sep">•</span>
            <span class="text-danger">{{ expenseTransactionsCount }} Expense</span>
          </div>
        </div>

        <!-- Average Spending Stats -->
        <div class="fin-card stat-box">
          <div class="stat-box-header">
            <span class="stat-box-lbl">Average Spending</span>
            <span class="badge badge-danger">Outflow Velocity</span>
          </div>
          <div class="stat-box-val-row">
            <span class="stat-box-number text-danger">{{ storage.currency() }}{{ avgSpendPerDay }}</span>
            <span class="stat-box-sub">/ day</span>
          </div>
          <div class="stat-box-footer">
            <span>Avg / Tx: <strong>{{ storage.currency() }}{{ avgSpendPerTx }}</strong></span>
            <span class="bullet-sep">•</span>
            <span>Max: <strong>{{ storage.currency() }}{{ maxExpense }}</strong></span>
          </div>
        </div>

        <!-- Average Income Stats -->
        <div class="fin-card stat-box">
          <div class="stat-box-header">
            <span class="stat-box-lbl">Average Income</span>
            <span class="badge badge-success">Inflow Velocity</span>
          </div>
          <div class="stat-box-val-row">
            <span class="stat-box-number text-success">{{ storage.currency() }}{{ avgIncomePerDay }}</span>
            <span class="stat-box-sub">/ day</span>
          </div>
          <div class="stat-box-footer">
            <span>Avg / Tx: <strong>{{ storage.currency() }}{{ avgIncomePerTx }}</strong></span>
            <span class="bullet-sep">•</span>
            <span>Max: <strong>{{ storage.currency() }}{{ maxIncome }}</strong></span>
          </div>
        </div>

        <!-- Net Savings Rate & Net Balance -->
        <div class="fin-card stat-box">
          <div class="stat-box-header">
            <span class="stat-box-lbl">Net Savings & Health</span>
            <span class="badge" [ngClass]="netBalance >= 0 ? 'badge-success' : 'badge-danger'">
              {{ savingsRate }}% Saved
            </span>
          </div>
          <div class="stat-box-val-row">
            <span class="stat-box-number" [class.text-success]="netBalance >= 0" [class.text-danger]="netBalance < 0">
              {{ netBalance >= 0 ? '+' : '' }}{{ storage.currency() }}{{ netBalance }}
            </span>
          </div>
          <div class="stat-box-footer">
            <span>Inflows: {{ storage.currency() }}{{ totalIncome }}</span>
            <span class="bullet-sep">•</span>
            <span>Outflows: {{ storage.currency() }}{{ totalExpense }}</span>
          </div>
        </div>
      </div>

      <!-- Interactive Chart Section with Chart Switcher & Category View Toggles -->
      <div class="fin-card chart-card mb-24">
        <!-- Chart Controls Header -->
        <div class="chart-header-row">
          <div>
            <h3 class="card-clean-title">Category Spending & Inflow Visualizer</h3>
            <p class="card-clean-sub">Explore proportional distribution across your custom categories.</p>
          </div>

          <div class="chart-action-bar">
            <!-- Focus Filter (All / Expense / Income) -->
            <div class="pill-segmented">
              <button type="button"
                      class="pill-btn"
                      [class.active]="categoryFocus === 'ALL'"
                      (click)="categoryFocus = 'ALL'">
                All
              </button>
              <button type="button"
                      class="pill-btn"
                      [class.active]="categoryFocus === 'EXPENSE'"
                      (click)="categoryFocus = 'EXPENSE'">
                Expenses
              </button>
              <button type="button"
                      class="pill-btn"
                      [class.active]="categoryFocus === 'INCOME'"
                      (click)="categoryFocus = 'INCOME'">
                Income
              </button>
            </div>

            <!-- Chart Style Switcher (Bar / Donut / Trend) -->
            <div class="chart-style-switcher">
              <button type="button"
                      class="style-btn"
                      [class.active]="chartStyle === 'BAR'"
                      (click)="chartStyle = 'BAR'"
                      title="Bar Breakdown Chart">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="20" x2="18" y2="10"></line>
                  <line x1="12" y1="20" x2="12" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
                <span>Bars</span>
              </button>
              <button type="button"
                      class="style-btn"
                      [class.active]="chartStyle === 'DONUT'"
                      (click)="chartStyle = 'DONUT'"
                      title="Donut Distribution">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <circle cx="12" cy="12" r="4"></circle>
                </svg>
                <span>Donut</span>
              </button>
              <button type="button"
                      class="style-btn"
                      [class.active]="chartStyle === 'TREND'"
                      (click)="chartStyle = 'TREND'"
                      title="Cashflow Timeline Trend">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                <span>Trend</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Chart Views -->
        <div class="chart-display-area mt-20">
          <!-- 1. BAR CHART VIEW -->
          @if (chartStyle === 'BAR') {
            <div class="bars-container">
              @if (displayedCategories.length > 0) {
                <div class="bars-list">
                  @for (cat of displayedCategories; track cat.categoryId) {
                    <div class="bar-row-item">
                      <div class="bar-meta-left">
                        <span class="bar-color-dot" [style.background-color]="cat.color"></span>
                        <span class="bar-cat-name">{{ cat.categoryName }}</span>
                        <span class="badge" [class.badge-income]="cat.type === 'INCOME'" [class.badge-expense]="cat.type === 'EXPENSE'">
                          {{ cat.type }}
                        </span>
                      </div>

                      <div class="bar-track-wrapper">
                        <div class="bar-fill"
                             [style.width.%]="cat.percentage"
                             [style.background-color]="cat.color">
                        </div>
                      </div>

                      <div class="bar-meta-right">
                        <span class="bar-amount">{{ storage.currency() }}{{ cat.amount }}</span>
                        <span class="bar-percent">{{ cat.percentage }}%</span>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="empty-chart-placeholder">
                  <p class="text-muted">No transactions recorded for the selected timeframe.</p>
                </div>
              }
            </div>
          }

          <!-- 2. DONUT / PROPORTIONAL CIRCLE VIEW -->
          @if (chartStyle === 'DONUT') {
            <div class="donut-view-grid">
              <div class="donut-visual-container">
                <svg viewBox="0 0 100 100" class="donut-svg">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--border-light)" stroke-width="12"/>
                  @for (segment of donutSegments; track segment.categoryId) {
                    <circle cx="50" cy="50" r="40"
                            fill="transparent"
                            [attr.stroke]="segment.color"
                            stroke-width="12"
                            [attr.stroke-dasharray]="segment.dashArray"
                            [attr.stroke-dashoffset]="segment.dashOffset"
                            class="donut-segment-circle" />
                  }
                </svg>
                <div class="donut-center-text">
                  <span class="donut-center-lbl">Total Flow</span>
                  <span class="donut-center-val">{{ storage.currency() }}{{ activeFocusTotal }}</span>
                </div>
              </div>

              <!-- Donut Legend Grid -->
              <div class="donut-legend-list">
                @for (cat of displayedCategories; track cat.categoryId) {
                  <div class="legend-item">
                    <div class="legend-badge">
                      <span class="legend-color-box" [style.background-color]="cat.color"></span>
                      <span class="legend-title">{{ cat.categoryName }}</span>
                    </div>
                    <div class="legend-values">
                      <span class="legend-amt">{{ storage.currency() }}{{ cat.amount }}</span>
                      <span class="legend-pct">{{ cat.percentage }}%</span>
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- 3. TIMELINE TREND VIEW -->
          @if (chartStyle === 'TREND') {
            <div class="trend-timeline-container">
              <div class="timeline-bars-chart">
                @for (point of dailyTrend; track point.date) {
                  <div class="timeline-col" [title]="point.date + ' — Income: ' + storage.currency() + point.income + ' | Expense: ' + storage.currency() + point.expense">
                    <div class="timeline-bar-group">
                      @if (point.income > 0) {
                        <div class="timeline-bar bg-income"
                             [style.height.px]="getScaledHeight(point.income)">
                        </div>
                      }
                      @if (point.expense > 0) {
                        <div class="timeline-bar bg-expense"
                             [style.height.px]="getScaledHeight(point.expense)">
                        </div>
                      }
                      @if (point.income === 0 && point.expense === 0) {
                        <div class="timeline-bar-empty"></div>
                      }
                    </div>
                    <span class="timeline-label">{{ point.label }}</span>
                  </div>
                }
              </div>
              <div class="timeline-legend">
                <span class="legend-pill"><span class="color-dot bg-income"></span> Inflows (Income)</span>
                <span class="legend-pill"><span class="color-dot bg-expense"></span> Outflows (Expenses)</span>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Separate Category Breakdown Tables (Income vs Expense) -->
      <div class="category-breakdown-grid">
        <!-- Expense Categories Breakdown -->
        <div class="fin-card">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Expense Categories Leaderboard</h3>
              <p class="card-clean-sub">Total: {{ storage.currency() }}{{ totalExpense }} ({{ expenseTransactionsCount }} transactions)</p>
            </div>
          </div>

          <div class="table-responsive">
            <table class="fin-table compact-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Share</th>
                  <th>Tx Count</th>
                  <th>Avg / Tx</th>
                </tr>
              </thead>
              <tbody>
                @if (expenseCategoryMetrics.length > 0) {
                  @for (cat of expenseCategoryMetrics; track cat.categoryId) {
                    <tr>
                      <td class="cell-main">
                        <div class="cat-pill-row">
                          <span class="cat-color-dot" [style.background-color]="cat.color"></span>
                          <span>{{ cat.categoryName }}</span>
                        </div>
                      </td>
                      <td class="text-danger font-bold">{{ storage.currency() }}{{ cat.amount }}</td>
                      <td>
                        <div class="pct-badge-wrapper">
                          <div class="mini-track"><div class="mini-bar bg-danger" [style.width.%]="cat.percentage"></div></div>
                          <span class="pct-val">{{ cat.percentage }}%</span>
                        </div>
                      </td>
                      <td>{{ cat.count }}</td>
                      <td class="cell-muted">{{ storage.currency() }}{{ cat.avgPerTx }}</td>
                    </tr>
                  }
                } @else {
                  <tr>
                    <td colspan="5" class="text-center py-16 text-muted">No expense entries in this period.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Income Categories Breakdown -->
        <div class="fin-card">
          <div class="card-header-clean">
            <div>
              <h3 class="card-clean-title">Income Sources Breakdown</h3>
              <p class="card-clean-sub">Total: {{ storage.currency() }}{{ totalIncome }} ({{ incomeTransactionsCount }} transactions)</p>
            </div>
          </div>

          <div class="table-responsive">
            <table class="fin-table compact-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Share</th>
                  <th>Tx Count</th>
                  <th>Avg / Tx</th>
                </tr>
              </thead>
              <tbody>
                @if (incomeCategoryMetrics.length > 0) {
                  @for (cat of incomeCategoryMetrics; track cat.categoryId) {
                    <tr>
                      <td class="cell-main">
                        <div class="cat-pill-row">
                          <span class="cat-color-dot" [style.background-color]="cat.color"></span>
                          <span>{{ cat.categoryName }}</span>
                        </div>
                      </td>
                      <td class="text-success font-bold">{{ storage.currency() }}{{ cat.amount }}</td>
                      <td>
                        <div class="pct-badge-wrapper">
                          <div class="mini-track"><div class="mini-bar bg-success" [style.width.%]="cat.percentage"></div></div>
                          <span class="pct-val">{{ cat.percentage }}%</span>
                        </div>
                      </td>
                      <td>{{ cat.count }}</td>
                      <td class="cell-muted">{{ storage.currency() }}{{ cat.avgPerTx }}</td>
                    </tr>
                  }
                } @else {
                  <tr>
                    <td colspan="5" class="text-center py-16 text-muted">No income entries in this period.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-page {
      display: flex;
      flex-direction: column;
    }

    .mb-24 {
      margin-bottom: 24px;
    }

    .mt-20 {
      margin-top: 20px;
    }

    .py-16 {
      padding: 16px 0;
    }

    .text-center {
      text-align: center;
    }

    .font-bold {
      font-weight: 700;
    }

    .timeframe-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: var(--radius-full);
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--brand-primary);
      box-shadow: 0 0 0 3px var(--brand-primary-subtle);
    }

    .timeframe-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 18px;
      flex-wrap: wrap;
    }

    .timeframe-mode-tabs {
      display: flex;
      background: var(--bg-surface-subtle);
      border-radius: var(--radius-md);
      padding: 3px;
      border: 1px solid var(--border-light);
      gap: 4px;
    }

    .tf-tab {
      padding: 6px 14px;
      border: none;
      background: transparent;
      font-size: 0.82rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      cursor: pointer;
      color: var(--text-muted);
      transition: all var(--transition-fast);
      font-family: inherit;
    }

    .tf-tab:hover {
      color: var(--text-main);
    }

    .tf-tab.active {
      background: var(--bg-surface);
      color: var(--brand-primary);
      box-shadow: var(--shadow-subtle);
    }

    .timeframe-controls {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .selector-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-step {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-card);
      background: var(--bg-surface);
      color: var(--text-main);
      cursor: pointer;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }

    .btn-step:hover {
      background: var(--bg-surface-subtle);
      border-color: var(--brand-primary);
    }

    .selector-label {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-main);
      padding: 0 4px;
    }

    .select-compact {
      height: 34px;
      padding: 4px 10px;
      font-size: 0.82rem;
      width: auto;
      min-width: 110px;
    }

    .custom-range-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .range-field {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .range-lbl {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }

    .stat-box {
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }

    .stat-box-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .stat-box-lbl {
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }

    .stat-box-val-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .stat-box-number {
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.02em;
    }

    .stat-box-sub {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .stat-box-footer {
      font-size: 0.74rem;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .bullet-sep {
      color: var(--text-light);
    }

    /* Chart Section */
    .chart-card {
      padding: 20px 24px;
    }

    .chart-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .chart-action-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .pill-segmented {
      display: flex;
      background: var(--bg-surface-subtle);
      padding: 3px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border-light);
    }

    .pill-btn {
      padding: 4px 12px;
      border: none;
      background: transparent;
      font-size: 0.78rem;
      font-weight: 600;
      border-radius: var(--radius-full);
      cursor: pointer;
      color: var(--text-muted);
      transition: all var(--transition-fast);
      font-family: inherit;
    }

    .pill-btn.active {
      background: var(--brand-primary);
      color: #ffffff;
      box-shadow: 0 2px 6px rgba(26, 115, 232, 0.3);
    }

    .chart-style-switcher {
      display: flex;
      background: var(--bg-surface-subtle);
      padding: 3px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
      gap: 2px;
    }

    .style-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border: none;
      background: transparent;
      font-size: 0.78rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      cursor: pointer;
      color: var(--text-muted);
      transition: all var(--transition-fast);
      font-family: inherit;
    }

    .style-btn.active {
      background: var(--bg-surface);
      color: var(--text-main);
      box-shadow: var(--shadow-subtle);
    }

    /* Bar Chart View */
    .bars-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .bar-row-item {
      display: grid;
      grid-template-columns: 220px 1fr 140px;
      align-items: center;
      gap: 16px;
    }

    .bar-meta-left {
      display: flex;
      align-items: center;
      gap: 8px;
      overflow: hidden;
    }

    .bar-color-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .bar-cat-name {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .bar-track-wrapper {
      height: 10px;
      background: var(--bg-surface-subtle);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: var(--radius-full);
      transition: width 0.4s ease;
    }

    .bar-meta-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      font-size: 0.84rem;
    }

    .bar-amount {
      font-weight: 700;
      color: var(--text-main);
    }

    .bar-percent {
      font-weight: 600;
      color: var(--text-muted);
      width: 44px;
      text-align: right;
    }

    /* Donut View */
    .donut-view-grid {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 32px;
      align-items: center;
    }

    .donut-visual-container {
      position: relative;
      width: 220px;
      height: 220px;
      margin: 0 auto;
    }

    .donut-svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    .donut-segment-circle {
      transition: stroke-dasharray 0.5s ease;
    }

    .donut-center-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .donut-center-lbl {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .donut-center-val {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.02em;
    }

    .donut-legend-list {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: var(--bg-surface-subtle);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
    }

    .legend-badge {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .legend-color-box {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      flex-shrink: 0;
    }

    .legend-title {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .legend-values {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .legend-amt {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .legend-pct {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    /* Timeline Trend View */
    .trend-timeline-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .timeline-bars-chart {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      height: 180px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border-light);
      overflow-x: auto;
    }

    .timeline-col {
      flex: 1;
      min-width: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      height: 100%;
      justify-content: flex-end;
      cursor: pointer;
    }

    .timeline-bar-group {
      display: flex;
      align-items: flex-end;
      gap: 3px;
      height: 140px;
    }

    .timeline-bar {
      width: 12px;
      border-radius: 3px 3px 0 0;
      transition: height 0.3s ease, opacity 0.2s ease;
    }

    .timeline-bar:hover {
      opacity: 0.8;
    }

    .timeline-bar-empty {
      width: 12px;
      height: 2px;
      background: var(--border-light);
      border-radius: 1px;
    }

    .bg-income { background-color: var(--color-success); }
    .bg-expense { background-color: var(--color-danger); }

    .timeline-label {
      font-size: 0.7rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .timeline-legend {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .legend-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .color-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }

    /* Category Breakdown Grid */
    .category-breakdown-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .compact-table th, .compact-table td {
      padding: 10px 12px;
      font-size: 0.82rem;
    }

    .cat-pill-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cat-color-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .pct-badge-wrapper {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .mini-track {
      width: 48px;
      height: 6px;
      background: var(--bg-surface-subtle);
      border-radius: 999px;
      overflow: hidden;
    }

    .mini-bar {
      height: 100%;
      border-radius: 999px;
    }

    .pct-val {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .empty-chart-placeholder {
      padding: 36px 0;
      text-align: center;
    }

    @media (max-width: 1024px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .category-breakdown-grid {
        grid-template-columns: 1fr;
      }
      .donut-view-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      .bar-row-item {
        grid-template-columns: 140px 1fr 110px;
      }
    }

    @media (max-width: 640px) {
      .stats-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .donut-legend-list {
        grid-template-columns: 1fr;
      }
      .timeframe-toolbar {
        flex-direction: column;
        align-items: stretch;
      }
      .timeframe-mode-tabs {
        overflow-x: auto;
        padding-bottom: 4px;
        -webkit-overflow-scrolling: touch;
      }
      .chart-header-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      .chart-action-bar {
        width: 100%;
        justify-content: space-between;
      }
      .bar-row-item {
        grid-template-columns: 1fr auto;
        gap: 6px;
      }
      .bar-track-wrapper {
        grid-column: 1 / -1;
        order: 3;
      }
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private categoryService = inject(CategoryService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);

  // Timeframe Settings
  public timeframe: TimeframeType = 'MONTH';
  public timeframeStartDate: string = '';
  public timeframeEndDate: string = '';

  // Week Controls
  public currentWeekOffset: number = 0;
  public weekStart: Date = new Date();
  public weekEnd: Date = new Date();
  public currentWeekNumber: number = 1;

  // Month Controls
  public selectedMonth: number = new Date().getMonth() + 1;
  public selectedYear: number = new Date().getFullYear();

  // Custom Controls
  public customStartDate: string = '';
  public customEndDate: string = '';

  // Dropdown Lists
  public months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];
  public years = [2024, 2025, 2026, 2027];

  // Visual Controls
  public chartStyle: ChartStyle = 'BAR';
  public categoryFocus: CategoryFocus = 'ALL';

  // Raw & Processed Data
  public transactions: TransactionResponse[] = [];
  public categories: CategoryResponse[] = [];
  public loading = false;

  // Computed Metrics
  public totalIncome: number = 0;
  public totalExpense: number = 0;
  public netBalance: number = 0;
  public savingsRate: number = 0;

  public totalTransactionsCount: number = 0;
  public incomeTransactionsCount: number = 0;
  public expenseTransactionsCount: number = 0;

  public avgSpendPerDay: number = 0;
  public avgSpendPerTx: number = 0;
  public avgIncomePerDay: number = 0;
  public avgIncomePerTx: number = 0;

  public maxExpense: number = 0;
  public maxIncome: number = 0;

  public expenseCategoryMetrics: CategoryMetric[] = [];
  public incomeCategoryMetrics: CategoryMetric[] = [];
  public dailyTrend: DailyTrendPoint[] = [];

  ngOnInit(): void {
    this.initDates();
    this.loadCategories();
  }

  private initDates(): void {
    const now = new Date();
    this.selectedMonth = now.getMonth() + 1;
    this.selectedYear = now.getFullYear();
    this.computeDateRange();
  }

  public setTimeframe(tf: TimeframeType): void {
    this.timeframe = tf;
    this.currentWeekOffset = 0;
    this.computeDateRange();
    this.loadData();
  }

  public stepWeek(delta: number): void {
    this.currentWeekOffset += delta;
    this.computeDateRange();
    this.loadData();
  }

  public onMonthYearChange(): void {
    this.computeDateRange();
    this.loadData();
  }

  public onYearChange(): void {
    this.computeDateRange();
    this.loadData();
  }

  private computeDateRange(): void {
    const pad = (n: number) => n < 10 ? `0${n}` : `${n}`;

    if (this.timeframe === 'WEEK') {
      const now = new Date();
      const currentDay = now.getDay();
      const diffToMonday = (currentDay === 0 ? -6 : 1) - currentDay + (this.currentWeekOffset * 7);

      const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
      const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);

      this.weekStart = mon;
      this.weekEnd = sun;
      this.currentWeekNumber = this.getWeekNumber(mon);

      this.timeframeStartDate = `${mon.getFullYear()}-${pad(mon.getMonth() + 1)}-${pad(mon.getDate())}`;
      this.timeframeEndDate = `${sun.getFullYear()}-${pad(sun.getMonth() + 1)}-${pad(sun.getDate())}`;

    } else if (this.timeframe === 'MONTH') {
      const firstDay = new Date(this.selectedYear, this.selectedMonth - 1, 1);
      const lastDay = new Date(this.selectedYear, this.selectedMonth, 0);

      this.timeframeStartDate = `${this.selectedYear}-${pad(this.selectedMonth)}-01`;
      this.timeframeEndDate = `${this.selectedYear}-${pad(this.selectedMonth)}-${pad(lastDay.getDate())}`;

    } else if (this.timeframe === 'YEAR') {
      this.timeframeStartDate = `${this.selectedYear}-01-01`;
      this.timeframeEndDate = `${this.selectedYear}-12-31`;

    } else {
      if (!this.customStartDate) {
        const now = new Date();
        this.customStartDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
        this.customEndDate = now.toISOString().split('T')[0];
      }
      this.timeframeStartDate = this.customStartDate;
      this.timeframeEndDate = this.customEndDate;
    }
  }

  private getWeekNumber(d: Date): number {
    const target = new Date(d.valueOf());
    const dayNr = (d.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
    }
    return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  }

  public get formattedDateRange(): string {
    if (!this.timeframeStartDate || !this.timeframeEndDate) return '';
    return `${this.timeframeStartDate} to ${this.timeframeEndDate}`;
  }

  public loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.categories = res.response;
          this.loadData();
        }
      }
    });
  }

  public loadData(): void {
    this.loading = true;
    this.transactionService.getTransactions(undefined, undefined, this.timeframeStartDate, this.timeframeEndDate).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS' && res.response) {
          this.transactions = res.response;
          this.processAnalytics();
        }
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err?.error?.message || 'Failed to load transaction data.');
      }
    });
  }

  private processAnalytics(): void {
    let incTotal = 0;
    let expTotal = 0;
    let incCount = 0;
    let expCount = 0;
    let maxInc = 0;
    let maxExp = 0;

    const expenseMap = new Map<number, { amount: number; count: number; name: string; color: string }>();
    const incomeMap = new Map<number, { amount: number; count: number; name: string; color: string }>();
    const dayMap = new Map<string, { income: number; expense: number }>();

    for (const tx of this.transactions) {
      const amt = Number(tx.amount || 0);
      const cat = this.categories.find(c => c.id === tx.categoryId || c.name === tx.categoryName);
      const catColor = cat?.color || (tx.type === 'INCOME' ? '#10b981' : '#1a73e8');

      if (tx.type === 'INCOME') {
        incTotal += amt;
        incCount++;
        if (amt > maxInc) maxInc = amt;

        const current = incomeMap.get(tx.categoryId) || { amount: 0, count: 0, name: tx.categoryName, color: catColor };
        current.amount += amt;
        current.count++;
        incomeMap.set(tx.categoryId, current);
      } else {
        expTotal += amt;
        expCount++;
        if (amt > maxExp) maxExp = amt;

        const current = expenseMap.get(tx.categoryId) || { amount: 0, count: 0, name: tx.categoryName, color: catColor };
        current.amount += amt;
        current.count++;
        expenseMap.set(tx.categoryId, current);
      }

      // Group by date for timeline
      const dStr = tx.transactionDate || '';
      const dayData = dayMap.get(dStr) || { income: 0, expense: 0 };
      if (tx.type === 'INCOME') dayData.income += amt;
      else dayData.expense += amt;
      dayMap.set(dStr, dayData);
    }

    this.totalIncome = Math.round(incTotal);
    this.totalExpense = Math.round(expTotal);
    this.netBalance = Math.round(incTotal - expTotal);
    this.savingsRate = incTotal > 0 ? Math.max(Math.round(((incTotal - expTotal) / incTotal) * 100), 0) : 0;

    this.totalTransactionsCount = this.transactions.length;
    this.incomeTransactionsCount = incCount;
    this.expenseTransactionsCount = expCount;

    this.maxIncome = Math.round(maxInc);
    this.maxExpense = Math.round(maxExp);

    // Number of days in the timeframe
    const d1 = new Date(this.timeframeStartDate);
    const d2 = new Date(this.timeframeEndDate);
    const diffDays = Math.max(Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24)) + 1, 1);

    this.avgSpendPerDay = Math.round(expTotal / diffDays);
    this.avgSpendPerTx = expCount > 0 ? Math.round(expTotal / expCount) : 0;
    this.avgIncomePerDay = Math.round(incTotal / diffDays);
    this.avgIncomePerTx = incCount > 0 ? Math.round(incTotal / incCount) : 0;

    // Process Expense Category Metrics
    this.expenseCategoryMetrics = Array.from(expenseMap.entries()).map(([catId, data]) => ({
      categoryId: catId,
      categoryName: data.name,
      type: 'EXPENSE' as TransactionType,
      color: data.color,
      amount: Math.round(data.amount),
      percentage: expTotal > 0 ? Math.round((data.amount / expTotal) * 100) : 0,
      count: data.count,
      avgPerTx: Math.round(data.amount / data.count)
    })).sort((a, b) => b.amount - a.amount);

    // Process Income Category Metrics
    this.incomeCategoryMetrics = Array.from(incomeMap.entries()).map(([catId, data]) => ({
      categoryId: catId,
      categoryName: data.name,
      type: 'INCOME' as TransactionType,
      color: data.color,
      amount: Math.round(data.amount),
      percentage: incTotal > 0 ? Math.round((data.amount / incTotal) * 100) : 0,
      count: data.count,
      avgPerTx: Math.round(data.amount / data.count)
    })).sort((a, b) => b.amount - a.amount);

    // Process Daily Timeline Trend
    const sortedDates = Array.from(dayMap.keys()).sort();
    this.dailyTrend = sortedDates.map(dStr => {
      const d = new Date(dStr);
      const label = `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
      const val = dayMap.get(dStr)!;
      return {
        date: dStr,
        label,
        income: Math.round(val.income),
        expense: Math.round(val.expense),
        net: Math.round(val.income - val.expense)
      };
    });
  }

  get displayedCategories(): CategoryMetric[] {
    if (this.categoryFocus === 'EXPENSE') return this.expenseCategoryMetrics;
    if (this.categoryFocus === 'INCOME') return this.incomeCategoryMetrics;
    return [...this.expenseCategoryMetrics, ...this.incomeCategoryMetrics].sort((a, b) => b.amount - a.amount);
  }

  get activeFocusTotal(): number {
    if (this.categoryFocus === 'EXPENSE') return this.totalExpense;
    if (this.categoryFocus === 'INCOME') return this.totalIncome;
    return this.totalExpense + this.totalIncome;
  }

  get donutSegments(): Array<{ categoryId: number; color: string; dashArray: string; dashOffset: number }> {
    const list = this.displayedCategories;
    const total = this.activeFocusTotal || 1;
    const circumference = 2 * Math.PI * 40; // 251.32

    let currentOffset = 0;
    return list.map(item => {
      const segLength = (item.amount / total) * circumference;
      const dashArray = `${segLength} ${circumference - segLength}`;
      const dashOffset = -currentOffset;
      currentOffset += segLength;
      return {
        categoryId: item.categoryId,
        color: item.color,
        dashArray,
        dashOffset
      };
    });
  }

  public getScaledHeight(amount: number): number {
    const max = Math.max(this.maxIncome, this.maxExpense, 100);
    const px = (amount / max) * 120;
    return Math.max(Math.round(px), 6);
  }
}
