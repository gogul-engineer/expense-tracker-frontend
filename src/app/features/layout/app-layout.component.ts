import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { TransactionModalComponent } from '../../shared/components/transaction-modal/transaction-modal.component';
import { TransactionService } from '../../core/services/transaction.service';
import { TransactionRequest } from '../../core/models/transaction.models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SidebarComponent,
    HeaderComponent,
    TransactionModalComponent
  ],
  template: `
    <div class="app-container">
      <!-- Left Sticky Sidebar -->
      <app-sidebar></app-sidebar>

      <!-- Main Scrollable Area -->
      <div class="main-content">
        <app-header (openAddModal)="showAddModal = true"></app-header>
        
        <main class="page-body">
          <router-outlet></router-outlet>
        </main>

        <footer class="app-footer">
          <span>© 2026 Smart Finance Hub</span>
          <span>Version 1.0.0</span>
        </footer>
      </div>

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
    .app-footer {
      padding: 16px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: #94a3b8;
      border-top: 1px solid var(--border-light);
      background-color: var(--bg-app);
    }
  `]
})
export class AppLayoutComponent {
  private transactionService = inject(TransactionService);
  private router = inject(Router);

  public showAddModal = false;

  public onTransactionSaved(req: TransactionRequest): void {
    this.transactionService.createTransaction(req).subscribe({
      next: () => {
        this.showAddModal = false;
        // Refresh current route to reflect new data
        const currentUrl = this.router.url;
        this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
          this.router.navigate([currentUrl]);
        });
      }
    });
  }
}
