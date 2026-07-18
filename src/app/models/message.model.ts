export interface ChatMessageCreateDto {
  chatId: number;
  sender: string;
  messageText: string;
}

export interface ChatMessageUpdateDto {
  messageText: string;
}

export interface ChatMessageResponseDto {
  messageId: number;
  chatId: number;
  sender: string;
  messageText: string;
  createdAt: string;
}

export interface CreateChatMessageResponse {
  chatMessage: ChatMessageResponseDto;
  message: string;
}

export interface GetAllChatMessagesResponse {
  chatMessages: ChatMessageResponseDto[];
}

export interface GetChatMessagesByChatIdResponse {
  chatMessages: ChatMessageResponseDto[];
}

export interface UpdateChatMessageResponse {
  message: string;
}

export interface DeleteChatMessageResponse {
  message: string;
}
