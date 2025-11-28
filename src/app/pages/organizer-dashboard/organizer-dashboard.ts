import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './organizer-dashboard.html',
  styleUrls: ['./organizer-dashboard.css'],
})
export class OrganizerDashboardPage {
  events: any[] = [];

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    this.events = this.storageService.getOrganizerEventsValue();
    document.body.classList.add('hide-layout');
  }

  ngOnDestroy() {
    document.body.classList.remove('hide-layout');
  }

  deleteEvent(index: number) {
    if (confirm('Are you sure you want to delete this event?')) {
      this.events.splice(index, 1);
      this.storageService.setOrganizerEvents(this.events);
    }
  }
  logout() {
    this.storageService.clearUserRole();
    alert('Logged out');
    window.location.href = '/login';
    this.storageService.clearLoggedUser();
  }
}
