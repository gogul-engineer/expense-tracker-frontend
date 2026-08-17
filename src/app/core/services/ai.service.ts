import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import {
  AiChatRequest,
  AiChatResponse,
  AiInsightResponse,
  AiRecommendation
} from '../models/ai.models';

@Injectable({
  providedIn: 'root'
})
export class AiService {

  private readonly baseUrl = `${environment.apiUrl}/ai`;

  constructor(private http: HttpClient) {}

  public chat(request: AiChatRequest): Observable<ApiResponse<AiChatResponse>> {
    return this.http.post<ApiResponse<AiChatResponse>>(`${this.baseUrl}/chat`, request);
  }

  public getInsights(): Observable<ApiResponse<AiInsightResponse>> {
    return this.http.get<ApiResponse<AiInsightResponse>>(`${this.baseUrl}/insights`);
  }

  public getRecommendations(): Observable<ApiResponse<AiRecommendation[]>> {
    return this.http.get<ApiResponse<AiRecommendation[]>>(`${this.baseUrl}/recommendations`);
  }
}
