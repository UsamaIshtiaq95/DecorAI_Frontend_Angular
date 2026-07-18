import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RoomResponseDto } from '../models/room.model';

export interface GenerateDesignResponse {
  chatId: number;
  rooms: RoomResponseDto[];
  message: string;
}

@Injectable({ providedIn: 'root' })
export class DesignService {
  private apiUrl = `${environment.apiUrl}/api/design`;

  constructor(private http: HttpClient) {}

  generateDesign(formData: FormData): Observable<GenerateDesignResponse> {
    return this.http.post<GenerateDesignResponse>(`${this.apiUrl}/generate`, formData);
  }
}
