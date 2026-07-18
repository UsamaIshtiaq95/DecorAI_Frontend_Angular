import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ChatCreateDto, ChatUpdateDto,
  CreateChatResponse, GetAllChatsResponse,
  GetChatByIdResponse, GetChatsByUserIdResponse,
  GetChatsByRoomIdResponse, UpdateChatResponse, DeleteChatResponse
} from '../models/chat.model';
import {
  ChatMessageCreateDto,
  CreateChatMessageResponse, GetAllChatMessagesResponse,
  GetChatMessagesByChatIdResponse, UpdateChatMessageResponse, DeleteChatMessageResponse
} from '../models/message.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private chatUrl = `${environment.apiUrl}/api/chats`;
  private messageUrl = `${environment.apiUrl}/api/chatmessages`;

  constructor(private http: HttpClient) {}

  getAllChats(): Observable<GetAllChatsResponse> {
    return this.http.get<GetAllChatsResponse>(this.chatUrl);
  }

  getChatById(id: number): Observable<GetChatByIdResponse> {
    return this.http.get<GetChatByIdResponse>(`${this.chatUrl}/${id}`);
  }

  getChatsByUserId(userId: number): Observable<GetChatsByUserIdResponse> {
    return this.http.get<GetChatsByUserIdResponse>(`${this.chatUrl}/user/${userId}`);
  }

  getChatsByRoomId(roomId: number): Observable<GetChatsByRoomIdResponse> {
    return this.http.get<GetChatsByRoomIdResponse>(`${this.chatUrl}/room/${roomId}`);
  }

  createChat(dto: ChatCreateDto): Observable<CreateChatResponse> {
    return this.http.post<CreateChatResponse>(this.chatUrl, { chatDto: dto });
  }

  updateChat(id: number, dto: ChatUpdateDto): Observable<UpdateChatResponse> {
    return this.http.put<UpdateChatResponse>(`${this.chatUrl}/${id}`, { chatDto: dto });
  }

  deleteChat(id: number): Observable<DeleteChatResponse> {
    return this.http.delete<DeleteChatResponse>(`${this.chatUrl}/${id}`);
  }

  getMessagesByChatId(chatId: number): Observable<GetChatMessagesByChatIdResponse> {
    return this.http.get<GetChatMessagesByChatIdResponse>(`${this.messageUrl}/chat/${chatId}`);
  }

  createMessage(dto: ChatMessageCreateDto): Observable<CreateChatMessageResponse> {
    return this.http.post<CreateChatMessageResponse>(this.messageUrl, { chatMessageDto: dto });
  }

  updateMessage(id: number, messageText: string): Observable<UpdateChatMessageResponse> {
    return this.http.put<UpdateChatMessageResponse>(`${this.messageUrl}/${id}`, { chatMessageDto: { messageText } });
  }

  deleteMessage(id: number): Observable<DeleteChatMessageResponse> {
    return this.http.delete<DeleteChatMessageResponse>(`${this.messageUrl}/${id}`);
  }
}
