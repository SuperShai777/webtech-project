import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-ticket-pages.html',
  styleUrls: ['./my-ticket-pages.css'],
})
export class MyTicketPages implements OnInit {
  tickets: any[] = [];

  constructor(private router: Router, private storageService: StorageService) {}

  ngOnInit() {
    this.loadTickets();
  }

  loadTickets() {
    const logged = this.storageService.getLoggedUserValue();

    if (!logged || logged.role !== 'attendee') {
      alert('Please login as Attendee to view your tickets.');
      this.router.navigate(['/login']);
      return;
    }

    const stored = this.storageService.getMyTicketsValue();

    this.tickets = stored.filter((t: any) => t.buyerEmail === logged.email);

    const events = this.storageService.getOrganizerEventsValue();

    this.tickets = this.tickets.map((t) => {
      const ev = events.find((e: any) => e.id === t.eventId);
      return {
        ...t,
        eventImage: ev?.image || '',
      };
    });
  }

  formatNumber(v: number) {
    return new Intl.NumberFormat('id-ID').format(v);
  }

  formatDate(dateString: string) {
    return new Date(dateString).toLocaleString('id-ID');
  }

  generateQR(text: string): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(
      text
    )}`;
  }
}
