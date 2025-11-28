import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-create-event-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-event.html',
  styleUrls: ['./create-event.css'],
})
export class CreateEventPageComponent {
  event = {
    title: '',
    date: '',
    time: '',
    description: '',
    image: '',
    location: 'Grand Event Hall – Jakarta',
    areas: [
      { name: 'Balcony', maxSeats: 0, tickets: [] as any[] },
      { name: 'Lower', maxSeats: 0, tickets: [] as any[] },
    ],
    discounts: [] as any[],
  };

  previewImage: string | ArrayBuffer | null = null;
  discountCode: string = '';

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    document.body.classList.add('hide-layout');
  }

  ngOnDestroy() {
    document.body.classList.remove('hide-layout');
  }

  onImageSelected(e: any) {
    const file = e.target.files[0];
    if (!file) return;

    this.compressImage(file, 800, 0.7).then((compressed) => {
      this.previewImage = compressed;
      this.event.image = compressed;
    }).catch(err => {
      console.error('Image compression failed', err);
      alert('Failed to process image');
    });
  }

  compressImage(file: File, maxWidth: number, quality: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event: any) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const elem = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }

          elem.width = width;
          elem.height = height;
          const ctx = elem.getContext('2d');
          if (!ctx) {
            reject('Canvas context not available');
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(ctx.canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  }

  addTicket(areaIndex: number) {
    this.event.areas[areaIndex].tickets.push({ name: '', price: null, seats: null });
  }

  removeTicket(areaIndex: number, ticketIndex: number) {
    this.event.areas[areaIndex].tickets.splice(ticketIndex, 1);
  }

  addDiscount() {
    if (!this.discountCode.trim()) {
      alert('Enter a discount code.');
      return;
    }
    this.event.discounts.push({ code: this.discountCode.trim(), discount: 10 });
    this.discountCode = '';
  }

  removeDiscount(i: number) {
    this.event.discounts.splice(i, 1);
  }

  validateForm(): boolean {
    if (!this.event.title.trim()) {
      alert('Event title is required.');
      return false;
    }
    if (!this.event.date) {
      alert('Event date is required.');
      return false;
    }
    if (!this.event.time) {
      alert('Event time is required.');
      return false;
    }
    if (!this.event.description.trim()) {
      alert('Event description is required.');
      return false;
    }
    if (!this.event.image) {
      alert('Event image is required.');
      return false;
    }

    for (let a = 0; a < this.event.areas.length; a++) {
      const area = this.event.areas[a];
      if (!area.maxSeats || area.maxSeats <= 0) {
        alert(`${area.name}: Max seats is required and must be > 0.`);
        return false;
      }
      if (!area.tickets || area.tickets.length === 0) {
        alert(`${area.name}: Add at least 1 ticket category.`);
        return false;
      }

      let totalAllocated = 0;
      for (let t of area.tickets) {
        if (!t.name || !t.name.toString().trim()) {
          alert(`${area.name}: Each ticket must have a name.`);
          return false;
        }
        if (t.price === null || t.price <= 0) {
          alert(`${area.name}: Each ticket must have valid price.`);
          return false;
        }
        if (t.seats === null || t.seats <= 0) {
          alert(`${area.name}: Each ticket must have at least 1 seat.`);
          return false;
        }
        totalAllocated += Number(t.seats);
      }

      if (totalAllocated > area.maxSeats) {
        alert(
          `${area.name}: Total allocated seats (${totalAllocated}) exceed max seats (${area.maxSeats}).`
        );
        return false;
      }
    }

    return true;
  }

  saveEvent() {
    if (!this.validateForm()) return;

    try {
      const newEvent = {
        ...this.event,
        id: Date.now(),
      };

      this.storageService.addOrganizerEvent(newEvent);

      alert('Event created successfully!');
      window.location.href = '/organizer-dashboard';
    } catch (e: any) {
      console.error('Save failed', e);
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        alert('Storage full! Please delete some old events or use a smaller image.');
      } else {
        alert('Failed to save event: ' + e.message);
      }
    }
  }

  goBack() {
    window.history.back();
  }
}
