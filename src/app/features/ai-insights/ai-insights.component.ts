import { Component, ElementRef, OnInit, ViewChild, inject, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { AiService } from '../../core/services/ai.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { AiInsightResponse, AiRecommendation } from '../../core/models/ai.models';

interface ChatMessage {
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
  suggestedFollowUps?: string[];
}

@Component({
  selector: 'app-ai-insights',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ai-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">AI Financial Copilot</span>
      </div>

      <!-- Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">FinOps AI Assistant</h1>
          <p class="page-subtitle">Personalized AI financial intelligence, automated expense analysis, and proactive saving recommendations.</p>
        </div>
      </div>

      <!-- Main Grid: Chatbot on Left, Insights & Recommendations on Right -->
      <div class="ai-grid">
        <!-- Chatbot Window -->
        <div class="fin-card chat-card">
          <div class="chat-header">
            <div class="ai-avatar-badge">
              <span class="ai-sparkle">✨</span>
            </div>
            <div>
              <h3 class="chat-title">FinOps Financial Copilot</h3>
              <p class="chat-status"><span class="status-dot"></span> Online & contextualized with your data</p>
            </div>
          </div>

          <!-- Messages Scroll Area -->
          <div class="chat-messages-container" #chatScroll>
            @for (msg of messages; track $index) {
              <div class="message-row" [ngClass]="msg.sender === 'USER' ? 'row-user' : 'row-ai'">
                @if (msg.sender === 'AI') {
                  <div class="ai-msg-avatar">✨</div>
                }
                <div class="message-bubble" [ngClass]="msg.sender === 'USER' ? 'bubble-user' : 'bubble-ai'">
                  <div class="message-text" [innerHTML]="formatMessage(msg.text)"></div>
                  <span class="message-time">{{ msg.timestamp }}</span>
                </div>
              </div>

              <!-- Suggested follow-ups -->
              @if (msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0) {
                <div class="suggested-pills">
                  @for (followUp of msg.suggestedFollowUps; track followUp) {
                    <button type="button" class="pill-btn" (click)="sendPrompt(followUp)">
                      {{ followUp }}
                    </button>
                  }
                </div>
              }
            }

            @if (loading) {
              <div class="message-row row-ai">
                <div class="ai-msg-avatar">✨</div>
                <div class="message-bubble bubble-ai typing-bubble">
                  <span class="typing-dot"></span>
                  <span class="typing-dot"></span>
                  <span class="typing-dot"></span>
                </div>
              </div>
            }
          </div>

          <!-- Quick Suggestion Prompts -->
          <div class="quick-prompts">
            <button type="button" class="quick-btn" (click)="sendPrompt('How can I save more this month?')">💡 How can I save more?</button>
            <button type="button" class="quick-btn" (click)="sendPrompt('What are my biggest expenses?')">📊 Analyze biggest expenses</button>
            <button type="button" class="quick-btn" (click)="sendPrompt('Am I within my spending limit?')">🛡️ Check limit status</button>
          </div>

          <!-- Chat Input -->
          <div class="chat-input-row">
            <input type="text"
                   placeholder="Ask anything about your income, expenses, budgets..."
                   class="form-control chat-input"
                   [(ngModel)]="userInput"
                   (keyup.enter)="sendMessage()"
                   [disabled]="loading">
            <button type="button" class="btn btn-primary btn-send" (click)="sendMessage()" [disabled]="!userInput.trim() || loading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>

        <!-- Right Pane: Automated Insights & Recommendations -->
        <div class="insights-pane">
          <!-- Insights Card -->
          <div class="fin-card">
            <div class="card-header-clean">
              <h3 class="card-clean-title">Automated Insights</h3>
            </div>

            @if (insights) {
              <p class="insights-summary">{{ insights.summary }}</p>
              
              <div class="insights-stats">
                <div class="stat-box">
                  <span class="stat-lbl">Savings Rate</span>
                  <span class="stat-num text-success">{{ insights.monthlySavingsRate }}%</span>
                </div>
                <div class="stat-box">
                  <span class="stat-lbl">Top Spending Area</span>
                  <span class="stat-num">{{ insights.topExpenseCategory }}</span>
                </div>
              </div>

              <div class="insights-items-list mt-16">
                @for (item of insights.insights; track item.title) {
                  <div class="insight-item-box" [ngClass]="item.severity.toLowerCase()">
                    <h4 class="item-title">{{ item.title }}</h4>
                    <p class="item-desc">{{ item.description }}</p>
                  </div>
                }
              </div>
            } @else {
              <p class="text-muted">Loading financial insights...</p>
            }
          </div>

          <!-- Personalized Recommendations -->
          <div class="fin-card mt-24">
            <div class="card-header-clean">
              <h3 class="card-clean-title">Personalized Recommendations</h3>
            </div>

            <div class="recommendations-list">
              @for (rec of recommendations; track rec.title) {
                <div class="rec-card">
                  <div class="rec-top">
                    <span class="rec-badge" [ngClass]="'badge-' + rec.priority.toLowerCase()">
                      {{ rec.priority }} Priority
                    </span>
                    <span class="rec-savings">Save {{ storage.currency() }}{{ rec.estimatedMonthlySavings }}/mo</span>
                  </div>
                  <h4 class="rec-title">{{ rec.title }}</h4>
                  <p class="rec-desc">{{ rec.description }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ai-page {
      display: flex;
      flex-direction: column;
    }

    .ai-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 24px;
    }

    .chat-card {
      display: flex;
      flex-direction: column;
      height: 680px;
      padding: 0;
      overflow: hidden;
    }

    .chat-header {
      padding: 16px 20px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .ai-avatar-badge {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--brand-primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .chat-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .chat-status {
      font-size: 0.76rem;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      background-color: var(--color-success);
      border-radius: 50%;
    }

    .chat-messages-container {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: var(--bg-surface-subtle);
    }

    .message-row {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      max-width: 90%;
    }

    .row-user {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .row-ai {
      align-self: flex-start;
    }

    .ai-msg-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--brand-primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.9rem;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .message-bubble {
      padding: 14px 18px;
      border-radius: var(--radius-lg);
      font-size: 0.88rem;
      line-height: 1.6;
      word-break: break-word;
    }

    .bubble-user {
      background-color: var(--brand-primary);
      color: #ffffff;
      border-bottom-right-radius: 2px;
    }

    .bubble-user .message-text,
    .bubble-user .message-text p,
    .bubble-user .message-text strong,
    .bubble-user .message-text span,
    .bubble-user .message-text li {
      color: #ffffff !important;
    }

    .bubble-ai {
      background-color: var(--bg-surface);
      color: var(--text-main);
      border: 1px solid var(--border-light);
      border-bottom-left-radius: 2px;
      box-shadow: var(--shadow-subtle);
    }

    /* Rich Markdown Styles inside Message Bubble */
    .message-text {
      font-size: 0.88rem;
      line-height: 1.6;
    }

    .message-text p {
      margin: 0 0 10px 0;
    }

    .message-text p:last-child {
      margin-bottom: 0;
    }

    .message-text h1,
    .message-text h2,
    .message-text h3,
    .message-text h4,
    .message-text h5 {
      color: var(--text-main);
      font-weight: 700;
      margin-top: 14px;
      margin-bottom: 6px;
      line-height: 1.35;
    }

    .message-text h1 { font-size: 1.05rem; }
    .message-text h2 { font-size: 1.0rem; }
    .message-text h3 { font-size: 0.95rem; }
    .message-text h4 { font-size: 0.90rem; }

    .message-text h1:first-child,
    .message-text h2:first-child,
    .message-text h3:first-child,
    .message-text h4:first-child {
      margin-top: 0;
    }

    .message-text ul,
    .message-text ol {
      margin: 6px 0 12px 0;
      padding-left: 20px;
    }

    .message-text li {
      margin-bottom: 6px;
      line-height: 1.55;
    }

    .message-text li:last-child {
      margin-bottom: 0;
    }

    .message-text strong,
    .message-text b {
      font-weight: 700;
      color: inherit;
    }

    .message-text code {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.82rem;
      color: var(--brand-primary);
    }

    .message-text pre {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      padding: 10px 14px;
      border-radius: var(--radius-md);
      overflow-x: auto;
      margin: 10px 0;
    }

    .message-text pre code {
      background: transparent;
      border: none;
      padding: 0;
      color: var(--text-main);
    }

    .message-text blockquote {
      border-left: 3px solid var(--brand-primary);
      margin: 10px 0;
      padding-left: 12px;
      color: var(--text-secondary);
      font-style: italic;
    }

    .message-text table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 0.82rem;
    }

    .message-text th,
    .message-text td {
      padding: 6px 10px;
      border: 1px solid var(--border-light);
      text-align: left;
    }

    .message-text th {
      background: var(--bg-surface-subtle);
      font-weight: 700;
      color: var(--text-main);
    }

    .message-time {
      display: block;
      font-size: 0.68rem;
      opacity: 0.65;
      margin-top: 6px;
      text-align: right;
    }

    .bubble-user .message-time {
      color: #ffffff;
      opacity: 0.75;
    }

    .suggested-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-left: 42px;
    }

    .pill-btn {
      background: var(--bg-surface);
      border: 1px solid var(--border-light);
      padding: 6px 12px;
      border-radius: var(--radius-full);
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--brand-primary);
      cursor: pointer;
      box-shadow: var(--shadow-subtle);
      transition: all var(--transition-fast);
    }

    .pill-btn:hover {
      background: var(--bg-surface-hover);
      border-color: var(--brand-primary);
    }

    .typing-bubble {
      display: flex;
      gap: 4px;
      padding: 14px 18px;
    }

    .typing-dot {
      width: 6px;
      height: 6px;
      background: var(--text-muted);
      border-radius: 50%;
      animation: pulse 1s infinite;
    }

    .quick-prompts {
      padding: 10px 16px;
      background: var(--bg-surface);
      border-top: 1px solid var(--border-light);
      display: flex;
      gap: 8px;
      overflow-x: auto;
    }

    .quick-btn {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-secondary);
      white-space: nowrap;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .quick-btn:hover {
      background: var(--bg-surface-hover);
      color: var(--text-main);
    }

    .chat-input-row {
      padding: 14px 16px;
      background: var(--bg-surface);
      border-top: 1px solid var(--border-light);
      display: flex;
      gap: 10px;
    }

    .chat-input {
      flex: 1;
      height: 42px;
    }

    .btn-send {
      width: 42px;
      height: 42px;
      padding: 0;
    }

    .insights-summary {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.5;
      margin-bottom: 16px;
    }

    .insights-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .stat-box {
      background: var(--bg-surface-subtle);
      padding: 12px 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
    }

    .stat-lbl {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .stat-num {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .mt-16 {
      margin-top: 16px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .insights-items-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .insight-item-box {
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      border-left: 4px solid var(--border-input);
      background: var(--bg-surface-subtle);
    }

    .insight-item-box.success {
      border-left-color: var(--color-success);
      background: var(--color-success-bg);
    }

    .insight-item-box.warning {
      border-left-color: var(--color-warning);
      background: var(--color-warning-bg);
    }

    .item-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .item-desc {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .recommendations-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .rec-card {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 14px 16px;
    }

    .rec-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .rec-badge {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: var(--radius-full);
    }

    .badge-high {
      background: var(--color-danger-bg);
      color: var(--color-danger-text);
      border: 1px solid var(--color-danger-border);
    }

    .badge-medium {
      background: var(--color-warning-bg);
      color: var(--color-warning-text);
      border: 1px solid var(--color-warning-border);
    }

    .badge-low {
      background: var(--color-info-bg);
      color: var(--color-info-text);
      border: 1px solid var(--color-info-border);
    }

    .rec-savings {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--color-success);
    }

    .rec-title {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .rec-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 4px;
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }

    @media (max-width: 1024px) {
      .ai-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      .chat-card {
        height: 600px;
      }
    }

    @media (max-width: 640px) {
      .chat-card {
        height: 520px;
        border-radius: var(--radius-md);
      }
      .chat-header {
        padding: 12px 14px;
      }
      .chat-messages-container {
        padding: 14px 12px;
        gap: 12px;
      }
      .message-row {
        max-width: 98%;
      }
      .message-bubble {
        padding: 10px 14px;
        font-size: 0.84rem;
      }
      .suggested-pills {
        margin-left: 0;
      }
      .quick-prompts {
        padding: 8px 12px;
      }
      .chat-input-row {
        padding: 10px 12px;
      }
      .insights-stats {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AiInsightsComponent implements OnInit, AfterViewChecked {
  private aiService = inject(AiService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);
  private sanitizer = inject(DomSanitizer);

  @ViewChild('chatScroll') private chatScrollContainer!: ElementRef;

  public messages: ChatMessage[] = [];
  public userInput = '';
  public loading = false;

  public insights: AiInsightResponse | null = null;
  public recommendations: AiRecommendation[] = [];
  private shouldScroll = false;

  constructor() {
    marked.setOptions({
      breaks: true,
      gfm: true
    });
  }

  ngOnInit(): void {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.messages.push({
      sender: 'AI',
      text: 'Hello! I am your FinOps AI Copilot. I have analyzed your income, expenses, category budgets, and spending limits. How can I help optimize your finances today?',
      timestamp: time,
      suggestedFollowUps: ['How can I save more this month?', 'What are my biggest expenses?']
    });

    this.loadInsights();
    this.loadRecommendations();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  public formatMessage(content: string): SafeHtml {
    if (!content) return '';
    try {
      const rawHtml = marked.parse(content) as string;
      return this.sanitizer.bypassSecurityTrustHtml(rawHtml);
    } catch {
      return content;
    }
  }

  private scrollToBottom(): void {
    try {
      this.chatScrollContainer.nativeElement.scrollTop = this.chatScrollContainer.nativeElement.scrollHeight;
    } catch {
      // Ignore if element not rendered
    }
  }

  public loadInsights(): void {
    this.aiService.getInsights().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.insights = res.response;
        }
      }
    });
  }

  public loadRecommendations(): void {
    this.aiService.getRecommendations().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.recommendations = res.response;
        }
      }
    });
  }

  public sendMessage(): void {
    if (!this.userInput.trim() || this.loading) return;

    const text = this.userInput.trim();
    this.userInput = '';
    this.sendPrompt(text);
  }

  public sendPrompt(promptText: string): void {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.messages.push({
      sender: 'USER',
      text: promptText,
      timestamp: now
    });
    this.shouldScroll = true;
    this.loading = true;

    this.aiService.chat({ message: promptText }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS' && res.response) {
          const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          this.messages.push({
            sender: 'AI',
            text: res.response.reply,
            timestamp: aiTime,
            suggestedFollowUps: res.response.suggestedFollowUps
          });
          this.shouldScroll = true;
        }
      },
      error: () => {
        this.loading = false;
        const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        this.messages.push({
          sender: 'AI',
          text: 'I am temporarily unable to connect to ChatGPT. Please verify your OpenAI API key or check back shortly.',
          timestamp: aiTime
        });
        this.shouldScroll = true;
      }
    });
  }
}
