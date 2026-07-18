export type RoomType = 'HomeSingle' | 'HomeDouble' | 'Marquee';
export type CeilingType = 'Flat' | 'Vaulted' | 'Dome' | 'Tent' | 'Peaked';

export interface RoomCreateDto {
  roomName: string;
  length: number;
  width: number;
  height: number;
  unit: string;
  roomType: RoomType;
  ceilingType?: CeilingType;
  roomGroupId?: number;
  area?: number;
}

export interface RoomUpdateDto {
  roomName: string;
  length: number;
  width: number;
  height: number;
  unit: string;
  roomType: RoomType;
  ceilingType?: CeilingType;
  area?: number;
}

export interface RoomResponseDto {
  roomId: number;
  roomName: string;
  length: number;
  width: number;
  height: number;
  unit: string;
  roomType: RoomType;
  ceilingType: CeilingType | null;
  roomGroupId: number | null;
  area: number | null;
  createdAt: string;
}

export interface CreateRoomResponse {
  room: RoomResponseDto;
  message: string;
}

export interface GetAllRoomsResponse {
  rooms: RoomResponseDto[];
}

export interface GetRoomByIdResponse {
  room: RoomResponseDto;
}

export interface UpdateRoomResponse {
  message: string;
}

export interface DeleteRoomResponse {
  message: string;
}
