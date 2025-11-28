import { Component } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  providers: [DecimalPipe, DatePipe],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css'],
})
export class AdminDashboardPage {
  organizerEvents: any[] = [];
  myTickets: any[] = [];

  totalEvents = 0;
  totalTicketsSold = 0;
  totalRevenue = 0;
  overallOccupancy = 0;

  selectedEventId: number | null = null;
  searchTitle: string = '';

  reportEventId: number | 'all' = 'all';
  reportType: 'ticket_sales' | 'revenue' | 'seat_occupancy' = 'ticket_sales';
  reportPeriod: 'daily' | 'weekly' | 'monthly' = 'monthly';
  reportDate: string = '';
  reportMonth: string = '';
  reportWeekStart: string = '';

  generatedReport: any = null;

  constructor(private router: Router, private dp: DatePipe, private storageService: StorageService) {}

  ngOnInit() {
    this.loadData();
    document.body.classList.add('hide-layout');
  }

  ngOnDestroy() {
    document.body.classList.remove('hide-layout');
  }

  loadData() {
    this.organizerEvents = this.storageService.getOrganizerEventsValue();
    this.myTickets = this.storageService.getMyTicketsValue();

    this.computeOverallStats();
  }

  computeOverallStats() {
    this.totalEvents = this.organizerEvents.length;

    let ticketsSold = 0;
    let revenue = 0;
    for (const t of this.myTickets) {
      const sumTickets = (t.tickets || []).reduce(
        (acc: number, x: any) => acc + (Number(x.qty) || 0),
        0
      );
      ticketsSold += sumTickets;
      revenue += Number(t.total || 0);
    }

    this.totalTicketsSold = ticketsSold;
    this.totalRevenue = revenue;

    let totalCapacity = 0;
    for (const e of this.organizerEvents) {
      if (!e.areas) continue;
      for (const a of e.areas) {
        totalCapacity += Number(a.maxSeats || 0);
      }
    }
    this.overallOccupancy = totalCapacity > 0 ? Math.round((ticketsSold / totalCapacity) * 100) : 0;
  }

  filteredEvents() {
    const q = this.searchTitle.trim().toLowerCase();
    if (!q) return this.organizerEvents;
    return this.organizerEvents.filter((e) => (e.title || '').toLowerCase().includes(q));
  }

  eventTicketsSold(eventId: number) {
    const tickets = this.myTickets.filter((t) => String(t.eventId) === String(eventId));
    return tickets.reduce(
      (acc, t) =>
        acc + (t.tickets || []).reduce((a: number, b: any) => a + (Number(b.qty) || 0), 0),
      0
    );
  }

  eventRevenue(eventId: number) {
    const tickets = this.myTickets.filter((t) => String(t.eventId) === String(eventId));
    return tickets.reduce((acc, t) => acc + Number(t.total || 0), 0);
  }

  eventTotalSeats(event: any) {
    if (!event.areas) return 0;
    return event.areas.reduce((acc: number, a: any) => acc + Number(a.maxSeats || 0), 0);
  }

  eventOccupancyPercent(event: any) {
    const sold = this.eventTicketsSold(event.id);
    const cap = this.eventTotalSeats(event);
    return cap > 0 ? Math.round((sold / cap) * 100) : 0;
  }

  deleteEvent(index: number) {
    if (!confirm('Delete this event? This will remove event and its tickets data.')) return;
    const ev = this.organizerEvents[index];
    this.organizerEvents.splice(index, 1);
    this.storageService.setOrganizerEvents(this.organizerEvents);

    const filteredTickets = this.myTickets.filter((t) => String(t.eventId) !== String(ev.id));
    this.storageService.setMyTickets(filteredTickets);

    this.loadData();
  }

  goToAnalyticsById(ev: any) {
    this.router.navigate(['/analytics', ev.id]);
  }

  logout() {
    this.storageService.clearUserRole();
    alert('Logged out');
    this.storageService.clearLoggedUser();
    window.location.href = '/login';
  }
}
