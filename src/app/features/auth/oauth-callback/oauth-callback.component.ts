import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="callback-container">
      <div class="spinner"></div>
      <h3 class="status-text">{{ statusMessage }}</h3>
    </div>
  `,
  styles: [`
    .callback-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: #f8fafc;
      gap: 20px;
    }

    .spinner {
      width: 48px;
      height: 48px;
      border: 4px solid #e2e8f0;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .status-text {
      font-size: 1.1rem;
      font-weight: 700;
      color: #0f172a;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class OAuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);

  public statusMessage = 'Authenticating with Google...';

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      if (code) {
        this.authService.loginWithGoogle(code).subscribe({
          next: (res) => {
            if (res.status === 'SUCCESS') {
              this.statusMessage = 'Authentication successful! Redirecting...';
              this.router.navigate(['/dashboard']);
            } else {
              this.statusMessage = 'Authentication failed. Redirecting to login...';
              setTimeout(() => this.router.navigate(['/login']), 2000);
            }
          },
          error: () => {
            this.statusMessage = 'Google login failed. Redirecting to login...';
            setTimeout(() => this.router.navigate(['/login']), 2000);
          }
        });
      } else {
        this.router.navigate(['/login']);
      }
    });
  }
}
