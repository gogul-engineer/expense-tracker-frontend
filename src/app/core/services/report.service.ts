import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TransactionType } from '../models/transaction.models';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private readonly baseUrl = `${environment.apiUrl}/reports`;

  constructor(private http: HttpClient) {}

  public exportTransactionsCsv(
    type?: TransactionType,
    categoryId?: number,
    startDate?: string,
    endDate?: string
  ): Observable<Blob> {
    const params = this.buildParams(type, categoryId, startDate, endDate);
    return this.http.get(`${this.baseUrl}/transactions/csv`, {
      params,
      responseType: 'blob'
    });
  }

  public exportTransactionsExcel(
    type?: TransactionType,
    categoryId?: number,
    startDate?: string,
    endDate?: string
  ): Observable<Blob> {
    const params = this.buildParams(type, categoryId, startDate, endDate);
    return this.http.get(`${this.baseUrl}/transactions/excel`, {
      params,
      responseType: 'blob'
    });
  }

  public exportTransactionsPdf(
    type?: TransactionType,
    categoryId?: number,
    startDate?: string,
    endDate?: string
  ): Observable<Blob> {
    const params = this.buildParams(type, categoryId, startDate, endDate);
    return this.http.get(`${this.baseUrl}/transactions/pdf`, {
      params,
      responseType: 'blob'
    });
  }

  private buildParams(
    type?: TransactionType,
    categoryId?: number,
    startDate?: string,
    endDate?: string
  ): HttpParams {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    if (categoryId) params = params.set('categoryId', categoryId.toString());
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return params;
  }
}
