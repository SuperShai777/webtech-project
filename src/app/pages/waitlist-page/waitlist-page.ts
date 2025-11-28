import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-waitlist-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './waitlist-page.html',
  styleUrls: ['./waitlist-page.css'],
})
export class WaitlistPage implements OnInit {
  [x: string]: any;
  eventId: any = null;
  event: any = null;
  entries: any[] = [];

  constructor(private route: ActivatedRoute, private router: Router, private storageService: StorageService) {}

  ngOnInit() {
    const logged = this.storageService.getLoggedUserValue();
    if (!logged || (logged.role !== 'organizer' && logged.role !== 'admin')) {
      alert('Only organizer or admin can view waitlist.');
      this.router.navigate(['/login']);
      return;
    }

    this.eventId = this.route.snapshot.paramMap.get('id');
    this.loadData();
  }

  loadData() {
    const events = this.storageService.getOrganizerEventsValue();
    this.event = events.find((e: any) => String(e.id) === String(this.eventId));

    const storedWait = this.storageService.getWaitlistValue();
    this.entries = storedWait.filter((w: any) => String(w.eventId) === String(this.eventId));
  }

  removeEntry(id: string) {
    this.storageService.removeWaitlistEntry(id);
    this.loadData();
  }

  notifyEntry(entry: any) {
    if (!confirm(`Notify ${entry.email}? (simulation)`)) return;

    this.removeEntry(entry.id);

    alert(`Simulated notify to ${entry.email}. They should check their email.`);
  }

  clearAll() {
    if (!confirm('Clear all waitlist entries for this event?')) return;
    const storedWait = this.storageService.getWaitlistValue();
    const filtered = storedWait.filter((w: any) => String(w.eventId) !== String(this.eventId));
    this.storageService.setWaitlist(filtered);
    this.loadData();
  }

  goBack() {
    this.router.navigate(['/organizer-dashboard']);
  }
}
