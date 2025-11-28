import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-buy-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './buy-ticket.html',
  styleUrls: ['./buy-ticket.css'],
})
export class TicketPage implements OnInit {
  event: any = null;
  eventIndex: number = -1;
  idParam: any = null;

  selections: number[][] = [];

  enteredDiscount = '';
  appliedDiscountCode = '';
  discountPercent = 0;
  discountValid = false;
  discountInvalid = false;

  subtotal = 0;
  discountAmount = 0;
  total = 0;
  totalTickets = 0;

  isSoldOut: boolean = false;

  constructor(private route: ActivatedRoute, private router: Router, private storageService: StorageService) {}

  ngOnInit() {
    this.idParam = this.route.snapshot.paramMap.get('id');

    let logged: any = null;
    try {
      logged = this.storageService.getLoggedUserValue();
    } catch (e) {
      logged = null;
    }

    if (!logged || logged.role !== 'attendee') {
      alert('You must be logged in as Attendee to buy tickets or join waitlist.');
      this.router.navigate(['/login']);
      return;
    }

    this.loadEvent();
  }

  loadEvent() {
    const events = this.storageService.getOrganizerEventsValue();

    this.eventIndex = events.findIndex((e: any) => String(e.id) === String(this.idParam));
    if (this.eventIndex === -1) {
      this.event = null;
      return;
    }

    this.event = events[this.eventIndex];

    if (!Array.isArray(this.event.areas)) this.event.areas = [];
    for (const area of this.event.areas) {
      if (!Array.isArray(area.tickets)) area.tickets = [];
    }

    this.selections = this.event.areas.map((area: any) => (area.tickets || []).map(() => 0));
    this.recalculate();
  }

  formatNumber(v: any) {
    if (v === null || v === undefined) return '0';
    return new Intl.NumberFormat('id-ID').format(Number(v));
  }

  areaAvailableSeats(areaIndex: number): number {
    const area = this.event?.areas?.[areaIndex];
    if (!area || !area.tickets) return 0;
    return area.tickets.reduce((acc: number, t: any) => acc + (Number(t.seats) || 0), 0);
  }

  onSelectionChange() {
    for (let a = 0; a < this.selections.length; a++) {
      for (let t = 0; t < this.selections[a].length; t++) {
        let val = Number(this.selections[a][t] || 0);
        const remaining = Number(this.event.areas[a].tickets[t].seats || 0);
        if (!isFinite(val) || val < 0) val = 0;
        if (val > remaining) val = remaining;
        this.selections[a][t] = val;
      }
    }
    this.recalculate();
  }

  useDiscount() {
    this.discountInvalid = false;
    this.discountValid = false;
    this.appliedDiscountCode = '';
    this.discountPercent = 0;

    if (!this.enteredDiscount || !this.enteredDiscount.trim()) {
      this.discountInvalid = true;
      return;
    }

    const code = this.enteredDiscount.trim().toLowerCase();
    const found = (this.event.discounts || []).find(
      (d: any) => String(d.code).toLowerCase() === code
    );

    if (found) {
      this.appliedDiscountCode = found.code;
      this.discountPercent = Number(found.discount) || 0;
      this.discountValid = true;
      this.discountInvalid = false;
    } else {
      this.appliedDiscountCode = '';
      this.discountPercent = 0;
      this.discountValid = false;
      this.discountInvalid = true;
    }

    this.recalculate();
  }

  clearDiscount() {
    this.enteredDiscount = '';
    this.appliedDiscountCode = '';
    this.discountPercent = 0;
    this.discountValid = false;
    this.discountInvalid = false;
    this.recalculate();
  }

  recalculate() {
    let sub = 0;
    let cnt = 0;
    if (!this.event || !this.event.areas) {
      this.subtotal = 0;
      this.total = 0;
      this.discountAmount = 0;
      this.totalTickets = 0;
      this.isSoldOut = false;
      return;
    }
    for (let a = 0; a < this.selections.length; a++) {
      for (let t = 0; t < this.selections[a].length; t++) {
        const qty = Number(this.selections[a][t] || 0);
        const price = Number(
          this.event.areas[a].tickets[t].price || this.event.areas[a].tickets[t].harga || 0
        );
        sub += qty * price;
        cnt += qty;
      }
    }
    this.subtotal = sub;
    this.totalTickets = cnt;
    this.discountAmount = Math.round((this.subtotal * (this.discountPercent || 0)) / 100);
    this.total = this.subtotal - this.discountAmount;

    this.isSoldOut = (this.event?.areas || []).every((area: any) =>
      (area?.tickets || []).every((t: any) => Number(t.seats) <= 0)
    );
  }

  confirmPurchase() {
    this.recalculate();
    if (this.totalTickets <= 0) {
      alert('Please select at least one ticket.');
      return;
    }

    for (let a = 0; a < this.selections.length; a++) {
      for (let t = 0; t < this.selections[a].length; t++) {
        const qty = Number(this.selections[a][t] || 0);
        const remaining = Number(this.event.areas[a].tickets[t].seats || 0);
        if (qty > remaining) {
          alert(
            `You selected ${qty} for ${this.event.areas[a].tickets[t].name} in ${this.event.areas[a].name}, but only ${remaining} remaining.`
          );
          return;
        }
      }
    }

    let logged: any = {};
    try {
      logged = JSON.parse(localStorage.getItem('loggedUser') || '{}');
    } catch (e) {
      logged = {};
    }
    if (!logged || logged.role !== 'attendee') {
      alert('Your session expired. Please login as Attendee again.');
      this.router.navigate(['/login']);
      return;
    }

    // Proceed to Payment Page
    this.proceedToPayment();
  }

  proceedToPayment() {
    const purchaseTickets: any[] = [];
    for (let a = 0; a < this.selections.length; a++) {
      for (let t = 0; t < this.selections[a].length; t++) {
        const qty = Number(this.selections[a][t] || 0);
        if (qty > 0) {
          const ticketInfo = this.event.areas[a].tickets[t];
          purchaseTickets.push({
            areaIndex: a,
            ticketIndex: t,
            areaName: this.event.areas[a].name,
            ticketName: ticketInfo.name || ticketInfo.ticketName,
            price: Number(ticketInfo.price || ticketInfo.harga || 0),
            qty,
          });
        }
      }
    }

    // Store purchase data temporarily in sessionStorage
    const purchaseData = {
      eventId: this.event.id,
      eventName: this.event.title,
      eventDate: this.event.date,
      eventLocation: this.event.location,
      tickets: purchaseTickets,
      subtotal: this.subtotal,
      discountCode: this.appliedDiscountCode || null,
      discountPercent: this.discountPercent || 0,
      discountAmount: this.discountAmount || 0,
      total: this.total,
      totalTickets: this.totalTickets,
    };

    sessionStorage.setItem('purchaseData', JSON.stringify(purchaseData));

    // Navigate to payment page with query parameters
    const queryParams = {
      eventId: this.event.id,
      eventName: this.event.title,
      eventDate: this.event.date,
      totalPrice: this.total,
      ticketType: purchaseTickets.map(t => t.ticketName).join(', '),
      quantity: this.totalTickets,
      unitPrice: this.totalTickets > 0 ? (this.subtotal / this.totalTickets).toFixed(2) : 0
    };

    this.router.navigate(['/payment'], { queryParams });
  }

  completePurchase() {
    const purchaseData = sessionStorage.getItem('purchaseData');
    if (!purchaseData) {
      alert('Purchase data not found. Please start over.');
      this.router.navigate(['/browse-events']);
      return;
    }

    const data = JSON.parse(purchaseData);

    const bookingRef = 'BK' + Date.now().toString().slice(-8);

    const loggedUser = this.storageService.getLoggedUserValue();
    const purchase = {
      id: bookingRef,
      buyerEmail: loggedUser?.email || null,
      buyerRole: loggedUser?.role || 'attendee',
      eventId: data.eventId,
      eventTitle: data.eventName,
      eventDate: data.eventDate,
      eventLocation: data.eventLocation,
      date: new Date().toISOString(),
      tickets: data.tickets,
      subtotal: data.subtotal,
      discountCode: data.discountCode || null,
      discountPercent: data.discountPercent || 0,
      discountAmount: data.discountAmount || 0,
      total: data.total,
      paid: true,
      paymentMethod: sessionStorage.getItem('paymentMethod') || 'credit-card'
    };

    this.storageService.addMyTicket(purchase);

    const events = this.storageService.getOrganizerEventsValue();

    if (this.eventIndex > -1 && events[this.eventIndex]) {
      for (const p of data.tickets) {
        const aI = p.areaIndex;
        const tI = p.ticketIndex;
        const prevSeats = Number(events[this.eventIndex].areas[aI].tickets[tI].seats || 0);
        events[this.eventIndex].areas[aI].tickets[tI].seats = Math.max(
          0,
          prevSeats - Number(p.qty)
        );
        const prevAreaMax = Number(events[this.eventIndex].areas[aI].maxSeats || 0);
        events[this.eventIndex].areas[aI].maxSeats = Math.max(0, prevAreaMax - Number(p.qty));
      }

      this.storageService.setOrganizerEvents(events);
    }

    // Clear session storage
    sessionStorage.removeItem('purchaseData');
    sessionStorage.removeItem('paymentMethod');

    alert('Purchase successful! Booking ref: ' + bookingRef);
    this.router.navigate(['/my-tickets']);
  }

  joinWaitlist() {
    let logged: any = null;
    try {
      logged = this.storageService.getLoggedUserValue();
    } catch (e) {
      logged = null;
    }

    if (!logged || logged.role !== 'attendee') {
      alert('You must be logged in as Attendee to join the waitlist.');
      this.router.navigate(['/login']);
      return;
    }

    const entry = {
      id: 'WL' + Date.now().toString().slice(-6),
      eventId: this.event.id,
      email: logged.email,
      name: logged.name || logged.email.split('@')[0],
      joinedAt: new Date().toISOString()
    };

    const storedWait = this.storageService.getWaitlistValue();

    const exists = storedWait.some((w: any) =>
      String(w.eventId) === String(entry.eventId) && w.email === entry.email
    );

    if (exists) {
      alert('You are already on the waitlist for this event.');
      return;
    }

    this.storageService.addWaitlistEntry(entry);
    alert('You have been added to the waitlist!');
  }

  goBack() {
    window.history.back();
  }
}
