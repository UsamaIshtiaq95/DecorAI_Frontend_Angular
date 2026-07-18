import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  RoomCreateDto, RoomUpdateDto,
  CreateRoomResponse, GetAllRoomsResponse,
  GetRoomByIdResponse, UpdateRoomResponse, DeleteRoomResponse
} from '../models/room.model';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private apiUrl = `${environment.apiUrl}/api/rooms`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<GetAllRoomsResponse> {
    return this.http.get<GetAllRoomsResponse>(this.apiUrl);
  }

  getById(id: number): Observable<GetRoomByIdResponse> {
    return this.http.get<GetRoomByIdResponse>(`${this.apiUrl}/${id}`);
  }

  create(dto: RoomCreateDto): Observable<CreateRoomResponse> {
    return this.http.post<CreateRoomResponse>(this.apiUrl, { roomDto: dto });
  }

  update(id: number, dto: RoomUpdateDto): Observable<UpdateRoomResponse> {
    return this.http.put<UpdateRoomResponse>(`${this.apiUrl}/${id}`, { roomDto: dto });
  }

  delete(id: number): Observable<DeleteRoomResponse> {
    return this.http.delete<DeleteRoomResponse>(`${this.apiUrl}/${id}`);
  }
}
