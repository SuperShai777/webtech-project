import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-payment-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-page.html',
  styleUrls: ['./payment-page.css']
})
export class PaymentPage {
  eventId: string | null = null;
  ticketData: any = null;
  selectedPayment = 'cc';
  isProcessing = false;
  paymentSuccess = false;

  paymentOptions = [
    {
      id: 'cc',
      name: 'Credit Card',
      desc: 'Visa, Mastercard'
    },
    {
      id: 'debit',
      name: 'Debit Card',
      desc: 'Bank Debit Card'
    },
    {
      id: 'ewallet',
      name: 'E-Wallet',
      desc: 'GCash, OVO, Dana'
    },
    {
      id: 'transfer',
      name: 'Bank Transfer',
      desc: 'Direct Bank Transfer'
    }
  ];

  constructor(private route: ActivatedRoute, public router: Router, private storageService: StorageService) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.eventId = params['eventId'];
      this.ticketData = {
        eventName: params['eventName'] || 'Event',
        ticketType: params['ticketType'] || 'General',
        quantity: parseInt(params['quantity']) || 1,
        unitPrice: parseFloat(params['unitPrice']) || 0,
        totalPrice: parseFloat(params['totalPrice']) || 0,
        eventDate: params['eventDate'] || 'TBD'
      };
    });
  }

  selectPayment(id: string) {
    this.selectedPayment = id;
  }

  processPayment() {
    if (!this.selectedPayment) {
      alert('Please select a payment method');
      return;
    }

    this.isProcessing = true;

    sessionStorage.setItem('paymentMethod', this.selectedPayment);

    setTimeout(() => {
      this.isProcessing = false;
      
      // Complete the purchase
      this.completePurchase();

      this.paymentSuccess = true;

      setTimeout(() => {
        this.router.navigate(['/my-tickets']);
      }, 2000);
    }, 2000);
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

    // Add ticket to my tickets
    this.storageService.addMyTicket(purchase);

    // Update event inventory
    const events = this.storageService.getOrganizerEventsValue();
    const eventIndex = events.findIndex((e: any) => String(e.id) === String(data.eventId));

    if (eventIndex > -1 && events[eventIndex]) {
      for (const p of data.tickets) {
        const aI = p.areaIndex;
        const tI = p.ticketIndex;
        
        if (events[eventIndex].areas[aI] && events[eventIndex].areas[aI].tickets[tI]) {
          const prevSeats = Number(events[eventIndex].areas[aI].tickets[tI].seats || 0);
          events[eventIndex].areas[aI].tickets[tI].seats = Math.max(
            0,
            prevSeats - Number(p.qty)
          );
          
          const prevAreaMax = Number(events[eventIndex].areas[aI].maxSeats || 0);
          events[eventIndex].areas[aI].maxSeats = Math.max(0, prevAreaMax - Number(p.qty));
        }
      }

      this.storageService.setOrganizerEvents(events);
    }

    // Clear session storage
    sessionStorage.removeItem('purchaseData');
    sessionStorage.removeItem('paymentMethod');

    alert('Purchase successful! Booking reference: ' + bookingRef);
  }
}