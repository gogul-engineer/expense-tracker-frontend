export interface AiChatRequest {
  message: string;
}

export interface AiChatResponse {
  reply: string;
  suggestedFollowUps: string[];
  timestamp: string;
}

export interface AiInsightItem {
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'SUCCESS';
  category: string;
}

export interface AiInsightResponse {
  summary: string;
  monthlySavingsRate: number;
  topExpenseCategory: string;
  insights: AiInsightItem[];
}

export interface AiRecommendation {
  title: string;
  description: string;
  type: string;
  estimatedMonthlySavings: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}
