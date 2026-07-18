import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatService } from '../../services/chat.service';
import { RoomService } from '../../services/room.service';
import { RoomResponseDto, RoomType } from '../../models/room.model';
import { ChatResponseDto } from '../../models/chat.model';
import { ChatMessageResponseDto } from '../../models/message.model';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-room-detail',
  templateUrl: './room-detail.component.html',
  styleUrls: ['./room-detail.component.css']
})
export class RoomDetailComponent implements OnInit, OnDestroy {
  @ViewChild('messageContainer') private messageContainer!: ElementRef;

  roomId = 0;
  room: RoomResponseDto | null = null;
  chats: ChatResponseDto[] = [];
  activeChat: ChatResponseDto | null = null;
  messages: ChatMessageResponseDto[] = [];
  newMessage = '';
  loading = true;
  sending = false;
  error = '';
  sidebarOpen = true;

  private sub: Subscription | null = null;
  private messagePollTimer: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
    this.roomId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.roomId) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadRoom();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.messagePollTimer) clearInterval(this.messagePollTimer);
  }

  loadRoom(): void {
    this.roomService.getById(this.roomId).subscribe({
      next: (res) => {
        this.room = res.room;
        this.loadChats();
      },
      error: () => {
        this.error = 'Room not found';
        this.loading = false;
      }
    });
  }

  loadChats(): void {
    this.chatService.getChatsByRoomId(this.roomId).subscribe({
      next: (res) => {
        this.chats = res.chats || [];
        if (this.chats.length > 0) {
          this.activeChat = this.chats[0];
          this.loadMessages();
        } else {
          this.loading = false;
        }
      },
      error: () => { this.loading = false; }
    });
  }

  loadMessages(): void {
    if (!this.activeChat) return;
    this.loading = true;
    this.chatService.getMessagesByChatId(this.activeChat.chatId).subscribe({
      next: (res) => {
        this.messages = res.chatMessages || [];
        this.loading = false;
        this.scrollToBottom();
      },
      error: () => { this.loading = false; }
    });
  }

  selectChat(chat: ChatResponseDto): void {
    this.activeChat = chat;
    this.loadMessages();
  }

  sendMessage(): void {
    const text = this.newMessage.trim();
    if (!text || !this.activeChat || this.sending) return;

    this.sending = true;
    this.chatService.createMessage({
      chatId: this.activeChat.chatId,
      sender: 'user',
      messageText: text
    }).subscribe({
      next: (res) => {
        this.messages.push(res.chatMessage);
        this.newMessage = '';
        this.sending = false;
        this.scrollToBottom();
      },
      error: () => { this.sending = false; }
    });
  }

  deleteMessage(messageId: number): void {
    if (confirm('Delete this message?')) {
      this.chatService.deleteMessage(messageId).subscribe({
        next: () => {
          this.messages = this.messages.filter(m => m.messageId !== messageId);
        }
      });
    }
  }

  deleteRoom(): void {
    if (confirm('Delete this room and all associated data?')) {
      this.roomService.delete(this.roomId).subscribe({
        next: () => this.router.navigate(['/dashboard'])
      });
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  get roomTypeLabel(): string {
    if (!this.room) return '';
    switch (this.room.roomType) {
      case 'HomeSingle': return 'Single Room';
      case 'HomeDouble': return 'Double Room';
      case 'Marquee': return 'Marquee';
      default: return this.room.roomType;
    }
  }

  formatAiText(text: string): string {
    if (!text) return '';
    let formatted = text;
    formatted = formatted.replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/^- (.*$)/gm, '<li>$1</li>');
    formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    formatted = formatted.replace(/\n/g, '<br/>');
    return formatted;
  }

  autoResize(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      } catch {}
    }, 150);
  }
}
