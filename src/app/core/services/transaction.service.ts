import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import { TransactionRequest, TransactionResponse, TransactionType } from '../models/transaction.models';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private readonly baseUrl = `${environment.apiUrl}/transactions`;

  constructor(private http: HttpClient) {}

  public getTransactions(
    type?: TransactionType,
    categoryId?: number,
    startDate?: string,
    endDate?: string
  ): Observable<ApiResponse<TransactionResponse[]>> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    if (categoryId) params = params.set('categoryId', categoryId.toString());
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<ApiResponse<TransactionResponse[]>>(this.baseUrl, { params });
  }

  public getTransactionById(id: number): Observable<ApiResponse<TransactionResponse>> {
    return this.http.get<ApiResponse<TransactionResponse>>(`${this.baseUrl}/${id}`);
  }

  public createTransaction(request: TransactionRequest): Observable<ApiResponse<TransactionResponse>> {
    return this.http.post<ApiResponse<TransactionResponse>>(this.baseUrl, request);
  }

  public updateTransaction(id: number, request: TransactionRequest): Observable<ApiResponse<TransactionResponse>> {
    return this.http.put<ApiResponse<TransactionResponse>>(`${this.baseUrl}/${id}`, request);
  }

  public deleteTransaction(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }
}
