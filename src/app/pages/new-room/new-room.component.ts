import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DesignService, GenerateDesignResponse } from '../../services/design.service';
import { RoomType, CeilingType } from '../../models/room.model';

@Component({
  standalone: false,
  selector: 'app-new-room',
  templateUrl: './new-room.component.html',
  styleUrls: ['./new-room.component.css']
})
export class NewRoomComponent {
  step: 'type' | 'form' | 'result' = 'type';
  roomType: RoomType = 'HomeSingle';
  loading = false;
  error = '';
  result: GenerateDesignResponse | null = null;

  roomName = '';
  length = 12;
  width = 10;
  height = 8;
  unit: 'ft' | 'm' = 'ft';
  style = 'Modern';

  roomName2 = '';
  length2 = 10;
  width2 = 8;
  height2 = 8;

  ceilingType: CeilingType = 'Flat';

  selectedFiles: File[] = [];
  previewUrls: string[] = [];

  roomTypes: { value: RoomType; label: string; icon: string; desc: string }[] = [
    { value: 'HomeSingle', label: 'Single Room', icon: '🏠', desc: 'Design a single room in your home' },
    { value: 'HomeDouble', label: 'Double Room', icon: '🏘️', desc: 'Design two connected rooms' },
    { value: 'Marquee', label: 'Event Marquee', icon: '⛺', desc: 'Design an event marquee space' },
  ];

  ceilingTypes: { value: CeilingType; label: string }[] = [
    { value: 'Flat', label: 'Flat Ceiling' },
    { value: 'Vaulted', label: 'Vaulted Ceiling' },
    { value: 'Dome', label: 'Dome Ceiling' },
    { value: 'Tent', label: 'Tent Ceiling' },
    { value: 'Peaked', label: 'Peaked Ceiling' },
  ];

  styles = [
    'Modern', 'Scandinavian', 'Bohemian', 'Minimalist',
    'Industrial', 'Traditional', 'Contemporary', 'Mid-Century Modern',
    'Coastal', 'Rustic', 'Art Deco', 'Mediterranean'
  ];

  constructor(
    private designService: DesignService,
    private router: Router
  ) {}

  selectType(type: RoomType): void {
    this.roomType = type;
    this.step = 'form';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      const remaining = 2 - this.selectedFiles.length;
      const toAdd = files.slice(0, remaining);
      for (const file of toAdd) {
        this.selectedFiles.push(file);
        const reader = new FileReader();
        reader.onload = (e) => {
          this.previewUrls.push(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
      input.value = '';
    }
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.previewUrls.splice(index, 1);
  }

  onSubmit(): void {
    this.error = '';

    const formData = new FormData();
    formData.append('RoomType', this.roomType.toLowerCase());
    formData.append('RoomName', this.roomName || `${this.roomType === 'Marquee' ? 'Marquee' : 'Room'}`);
    formData.append('Length', this.length.toString());
    formData.append('Width', this.width.toString());
    formData.append('Height', this.height.toString());
    formData.append('Unit', this.unit);
    formData.append('Style', this.style);

    if (this.roomType === 'HomeDouble') {
      formData.append('RoomName2', this.roomName2 || 'Second Room');
      formData.append('Length2', this.length2.toString());
      formData.append('Width2', this.width2.toString());
      formData.append('Height2', this.height2.toString());
    }

    if (this.roomType === 'Marquee') {
      formData.append('CeilingType', this.ceilingType);
    }

    for (const file of this.selectedFiles) {
      formData.append('Files', file);
    }

    this.loading = true;
    this.designService.generateDesign(formData).subscribe({
      next: (res) => {
        this.result = res;
        this.step = 'result';
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || err.message || 'Failed to generate design';
        this.loading = false;
      }
    });
  }

  viewRoom(): void {
    if (this.result?.rooms?.length) {
      this.router.navigate(['/rooms', this.result.rooms[0].roomId]);
    }
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  backToType(): void {
    this.step = 'type';
    this.error = '';
  }
}
