export interface ChatCreateDto {
  title: string;
  roomId: number;
  userId: number;
  contextId: number;
}

export interface ChatUpdateDto {
  title: string;
}

export interface ChatResponseDto {
  chatId: number;
  title: string;
  roomId: number;
  roomName: string;
  userId: number;
  userName: string;
  contextId: number;
  createdAt: string;
}

export interface CreateChatResponse {
  chat: ChatResponseDto;
  message: string;
}

export interface GetAllChatsResponse {
  chats: ChatResponseDto[];
}

export interface GetChatByIdResponse {
  chat: ChatResponseDto;
}

export interface GetChatsByUserIdResponse {
  chats: ChatResponseDto[];
}

export interface GetChatsByRoomIdResponse {
  chats: ChatResponseDto[];
}

export interface UpdateChatResponse {
  message: string;
}

export interface DeleteChatResponse {
  message: string;
}
