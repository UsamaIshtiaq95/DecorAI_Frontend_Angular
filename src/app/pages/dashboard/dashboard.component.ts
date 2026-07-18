import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { ChatService } from '../../services/chat.service';
import { RoomResponseDto } from '../../models/room.model';

@Component({
  standalone: false,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  rooms: RoomResponseDto[] = [];
  chatCounts: Record<number, number> = {};
  loading = true;
  error = '';

  constructor(
    private roomService: RoomService,
    private chatService: ChatService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    this.loading = true;
    this.roomService.getAll().subscribe({
      next: (res) => {
        this.rooms = res.rooms || [];
        this.loadChatCounts();
      },
      error: () => {
        this.error = 'Failed to load rooms';
        this.loading = false;
      }
    });
  }

  loadChatCounts(): void {
    if (this.rooms.length === 0) {
      this.loading = false;
      return;
    }
    let completed = 0;
    for (const room of this.rooms) {
      this.chatService.getChatsByRoomId(room.roomId).subscribe({
        next: (res) => { this.chatCounts[room.roomId] = (res.chats || []).length; },
        error: () => { this.chatCounts[room.roomId] = 0; },
        complete: () => {
          completed++;
          if (completed === this.rooms.length) this.loading = false;
        }
      });
    }
  }

  viewRoom(roomId: number): void {
    this.router.navigate(['/rooms', roomId]);
  }

  deleteRoom(roomId: number, event: Event): void {
    event.stopPropagation();
    if (confirm('Delete this room and all associated data?')) {
      this.roomService.delete(roomId).subscribe({
        next: () => this.loadRooms(),
        error: () => this.error = 'Failed to delete room'
      });
    }
  }

  newRoom(): void {
    this.router.navigate(['/rooms/new']);
  }

  getRoomTypeLabel(type: string): string {
    switch (type) {
      case 'HomeSingle': return 'Single Room';
      case 'HomeDouble': return 'Double Room';
      case 'Marquee': return 'Marquee';
      default: return type;
    }
  }

  getRoomTypeIcon(type: string): string {
    switch (type) {
      case 'HomeSingle': return '🏠';
      case 'HomeDouble': return '🏘️';
      case 'Marquee': return '⛺';
      default: return '🏠';
    }
  }
}
