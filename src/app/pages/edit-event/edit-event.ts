import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-edit-event',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-event.html',
  styleUrls: ['./edit-event.css']
})
export class EditEventPage {

  eventId: number = 0;
  event: any = {};

  constructor(private route: ActivatedRoute, private storageService: StorageService) {}

  ngOnInit() {
    this.eventId = Number(this.route.snapshot.paramMap.get('id'));

    const events = this.storageService.getOrganizerEventsValue();

    if (!events || !events[this.eventId]) {
      alert('Event not found.');
      window.history.back();
      return;
    }

    this.event = events[this.eventId];

    if (!this.event.areas) {
      this.event.areas = [
        { name: 'Balcony', maxSeats: 0, tickets: [] },
        { name: 'Lower Foyer', maxSeats: 0, tickets: [] }
      ];
    } else {
      if (!Array.isArray(this.event.areas)) {
        this.event.areas = [
          { name: 'Balcony', maxSeats: 0, tickets: [] },
          { name: 'Lower Foyer', maxSeats: 0, tickets: [] }
        ];
      } else {
        if (!this.event.areas[0]) this.event.areas[0] = { name: 'Balcony', maxSeats: 0, tickets: [] };
        if (!this.event.areas[1]) this.event.areas[1] = { name: 'Lower Foyer', maxSeats: 0, tickets: [] };
      }
    }

    this.event.areas.forEach((a: any) => {
      if (!a.tickets) a.tickets = [];
    });

    document.body.classList.add('hide-layout');
  }

  ngOnDestroy() {
    document.body.classList.remove('hide-layout');
  }

  addTicket(areaIndex: number) {
    this.event.areas[areaIndex].tickets.push({ name: '', price: 0, seats: 0 });
  }

  removeTicket(areaIndex: number, ticketIndex: number) {
    this.event.areas[areaIndex].tickets.splice(ticketIndex, 1);
  }

  validate(): boolean {
    if (!this.event.title || !this.event.title.toString().trim()) {
      alert('Event title is required.');
      return false;
    }

    if (!this.event.description || !this.event.description.toString().trim()) {
      alert('Event description is required.');
      return false;
    }

    for (let a of this.event.areas) {
      if (!a.maxSeats || Number(a.maxSeats) <= 0) {
        alert(`${a.name}: max seats must be > 0`);
        return false;
      }

      if (!a.tickets || a.tickets.length === 0) {
        alert(`${a.name}: at least one ticket category is required.`);
        return false;
      }

      let total = 0;
      for (let t of a.tickets) {
        if (!t.name || !t.name.toString().trim()) { alert(`${a.name}: each ticket needs a name.`); return false; }
        if (!t.price || Number(t.price) <= 0) { alert(`${a.name}: ticket price must be > 0.`); return false; }
        if (!t.seats || Number(t.seats) <= 0) { alert(`${a.name}: ticket seats must be > 0.`); return false; }
        total += Number(t.seats);
      }

      if (total > Number(a.maxSeats)) { alert(`${a.name}: total allocated ticket seats (${total}) exceed maxSeats (${a.maxSeats}).`); return false; }
    }

    return true;
  }

  saveEvent() {
    if (!this.validate()) return;

    const events = this.storageService.getOrganizerEventsValue();

    const toStore = JSON.parse(JSON.stringify(this.event));

    events[this.eventId] = toStore;
    this.storageService.setOrganizerEvents(events);

    alert('Event updated successfully!');
    window.history.back();
  }

  goBack() {
    window.history.back();
  }
}
