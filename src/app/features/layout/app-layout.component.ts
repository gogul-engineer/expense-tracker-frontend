import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';
import { TransactionModalComponent } from '../../shared/components/transaction-modal/transaction-modal.component';
import { TransactionService } from '../../core/services/transaction.service';
import { ToastService } from '../../core/services/toast.service';
import { TransactionRequest } from '../../core/models/transaction.models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent,
    ToastComponent,
    TransactionModalComponent
  ],
  template: `
    <div class="app-container">
      <!-- Left Collapsible Sidebar / Mobile Drawer -->
      <app-sidebar
        [isCollapsed]="isSidebarCollapsed"
        [isMobileOpen]="isMobileSidebarOpen"
        (toggleCollapse)="isSidebarCollapsed = !isSidebarCollapsed"
        (closeMobileSidebar)="isMobileSidebarOpen = false">
      </app-sidebar>

      <!-- Mobile Backdrop Overlay -->
      @if (isMobileSidebarOpen) {
        <div class="sidebar-backdrop" (click)="isMobileSidebarOpen = false"></div>
      }

      <!-- Main Content Area -->
      <div class="main-content">
        <app-header
          [isSidebarCollapsed]="isSidebarCollapsed"
          (toggleSidebar)="onToggleSidebar()">
        </app-header>
        
        <main class="page-body">
          <router-outlet></router-outlet>
        </main>

        <footer class="app-footer">
          <span>© 2026 FinOps Personal Finance Platform</span>
          <span class="footer-version">Enterprise Edition v1.0.0</span>
        </footer>
      </div>

      <!-- Floating Action Button (+ New) on Bottom Right -->
      <div class="fab-bottom-right">
        <button type="button"
                class="fab-btn"
                (click)="showAddModal = true"
                title="Add New Transaction (+)">
          <svg class="fab-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span class="fab-text">New Transaction</span>
        </button>
      </div>

      <!-- Global Toast Container -->
      <app-toast></app-toast>

      <!-- Global Quick Add Transaction Modal -->
      @if (showAddModal) {
        <app-transaction-modal
          (close)="showAddModal = false"
          (saved)="onTransactionSaved($event)">
        </app-transaction-modal>
      }
    </div>
  `,
  styles: [`
    .sidebar-backdrop {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(2px);
      z-index: 1050;
      animation: fadeIn 0.2s ease-out;
    }

    .app-footer {
      padding: 16px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.78rem;
      color: var(--text-muted);
      border-top: 1px solid var(--border-light);
      background-color: var(--bg-surface);
      margin-top: auto;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* Google Style Floating Action Button on Bottom Right */
    .fab-bottom-right {
      position: fixed;
      bottom: 28px;
      right: 28px;
      z-index: 1000;
      animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .fab-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      height: 48px;
      padding: 0 20px 0 16px;
      background: var(--brand-primary);
      color: #ffffff;
      border: none;
      border-radius: var(--radius-full);
      box-shadow: 0 6px 20px rgba(26, 115, 232, 0.45), 0 2px 6px rgba(0, 0, 0, 0.15);
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 700;
      font-family: inherit;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }

    .fab-btn:hover {
      background: var(--brand-primary-hover);
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 8px 25px rgba(26, 115, 232, 0.55);
    }

    .fab-btn:active {
      transform: translateY(0) scale(0.98);
    }

    .fab-icon {
      transition: transform var(--transition-fast);
    }

    .fab-btn:hover .fab-icon {
      transform: rotate(90deg);
    }

    @media (max-width: 768px) {
      .app-footer {
        padding: 14px 16px;
        font-size: 0.74rem;
      }
    }

    @media (max-width: 640px) {
      .fab-bottom-right {
        right: 18px;
        bottom: 18px;
      }
      .fab-text {
        display: none;
      }
      .fab-btn {
        width: 48px;
        height: 48px;
        padding: 0;
        justify-content: center;
      }
    }
  `]
})
export class AppLayoutComponent {
  private transactionService = inject(TransactionService);
  private toast = inject(ToastService);
  private router = inject(Router);

  public isSidebarCollapsed = false;
  public isMobileSidebarOpen = false;
  public showAddModal = false;

  public onToggleSidebar(): void {
    if (window.innerWidth <= 1024) {
      this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
    } else {
      this.isSidebarCollapsed = !this.isSidebarCollapsed;
    }
  }

  public onTransactionSaved(req: TransactionRequest): void {
    this.transactionService.createTransaction(req).subscribe({
      next: (res) => {
        this.showAddModal = false;
        this.toast.success(res.message || 'Transaction recorded successfully!');
        const currentUrl = this.router.url;
        this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
          this.router.navigate([currentUrl]);
        });
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Failed to record transaction.');
      }
    });
  }
}
