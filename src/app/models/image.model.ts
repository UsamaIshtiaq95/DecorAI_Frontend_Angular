export interface ImageCreateDto {
  roomId: number | null;
  fileName: string;
  filePath: string;
}

export interface ImageUpdateDto {
  roomId: number | null;
  fileName: string;
  filePath: string;
}

export interface ImageResponseDto {
  imageId: number;
  roomId: number | null;
  roomName: string;
  fileName: string;
  filePath: string;
  uploadedAt: string;
}

export interface GetImagesByRoomIdResponse {
  images: ImageResponseDto[];
}
