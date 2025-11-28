    import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface LoggedUser {
  email: string;
  role: string;
  name?: string;
}

export interface OrganizerEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  description: string;
  image: string;
  location: string;
  areas: Array<{
    name: string;
    maxSeats: number;
    tickets: Array<{
      name?: string;
      ticketName?: string;
      price?: number;
      harga?: number;
      seats?: number;
    }>;
  }>;
  discounts: any[];
}

export interface MyTicket {
  id: string;
  buyerEmail: string | null;
  buyerRole: string;
  eventId: number;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  date: string;
  tickets: any[];
  subtotal: number;
  discountCode: string | null;
  discountPercent: number;
  discountAmount: number;
  total: number;
  paid: boolean;
  paymentMethod: string;
}

export interface WaitlistEntry {
  id: string;
  eventId: number;
  email: string;
  name: string;
  joinedAt: string;
}

export interface OrganizerApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  description: string;
  status: string;
  appliedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private loggedUserSubject = new BehaviorSubject<LoggedUser | null>(this.getLoggedUser());
  private userRoleSubject = new BehaviorSubject<string | null>(this.getUserRole());
  private organizerEventsSubject = new BehaviorSubject<OrganizerEvent[]>(this.getOrganizerEvents());
  private myTicketsSubject = new BehaviorSubject<MyTicket[]>(this.getMyTickets());
  private waitlistSubject = new BehaviorSubject<WaitlistEntry[]>(this.getWaitlist());
  private organizerApplicationsSubject = new BehaviorSubject<OrganizerApplication[]>(
    this.getOrganizerApplications()
  );

  public loggedUser$ = this.loggedUserSubject.asObservable();
  public userRole$ = this.userRoleSubject.asObservable();
  public organizerEvents$ = this.organizerEventsSubject.asObservable();
  public myTickets$ = this.myTicketsSubject.asObservable();
  public waitlist$ = this.waitlistSubject.asObservable();
  public organizerApplications$ = this.organizerApplicationsSubject.asObservable();

  constructor() {
    this.initializeFromStorage();
  }

  // Initialize from localStorage (if it exists)
  private initializeFromStorage() {
    try {
      const loggedUserData = localStorage.getItem('loggedUser');
      if (loggedUserData) {
        const user = JSON.parse(loggedUserData);
        this.loggedUserSubject.next(user);
      }

      const userRole = localStorage.getItem('user_role');
      if (userRole) {
        this.userRoleSubject.next(userRole);
      }

      const organizerEvents = localStorage.getItem('organizer_events');
      if (organizerEvents) {
        const events = JSON.parse(organizerEvents);
        this.organizerEventsSubject.next(events);
      }

      const myTickets = localStorage.getItem('my_tickets');
      if (myTickets) {
        const tickets = JSON.parse(myTickets);
        this.myTicketsSubject.next(tickets);
      }

      const waitlist = localStorage.getItem('waitlist');
      if (waitlist) {
        const waitlistData = JSON.parse(waitlist);
        this.waitlistSubject.next(waitlistData);
      }

      const applications = localStorage.getItem('organizer_applications');
      if (applications) {
        const appData = JSON.parse(applications);
        this.organizerApplicationsSubject.next(appData);
      }
    } catch (error) {
      console.error('Error initializing from localStorage:', error);
    }
  }

  // ===== Logged User Management =====
  setLoggedUser(user: LoggedUser): void {
    this.loggedUserSubject.next(user);
    this.syncToStorage();
  }

  getLoggedUserValue(): LoggedUser | null {
    return this.loggedUserSubject.value;
  }

  getLoggedUser(): LoggedUser | null {
    try {
      const data = localStorage.getItem('loggedUser');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting logged user:', error);
      return null;
    }
  }

  clearLoggedUser(): void {
    this.loggedUserSubject.next(null);
    this.syncToStorage();
  }

  // ===== User Role Management =====
  setUserRole(role: string): void {
    this.userRoleSubject.next(role);
    this.syncToStorage();
  }

  getUserRole(): string | null {
    try {
      return localStorage.getItem('user_role');
    } catch (error) {
      console.error('Error getting user role:', error);
      return null;
    }
  }

  getUserRoleValue(): string | null {
    return this.userRoleSubject.value;
  }

  clearUserRole(): void {
    this.userRoleSubject.next(null);
    this.syncToStorage();
  }

  // ===== Organizer Events Management =====
  setOrganizerEvents(events: OrganizerEvent[]): void {
    this.organizerEventsSubject.next(events);
    this.syncToStorage();
  }

  getOrganizerEventsValue(): OrganizerEvent[] {
    return this.organizerEventsSubject.value;
  }

  getOrganizerEvents(): OrganizerEvent[] {
    try {
      const data = localStorage.getItem('organizer_events');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting organizer events:', error);
      return [];
    }
  }

  addOrganizerEvent(event: OrganizerEvent): void {
    const events = this.getOrganizerEventsValue();
    events.push(event);
    this.setOrganizerEvents(events);
  }

  updateOrganizerEvent(eventId: number, updatedEvent: OrganizerEvent): void {
    const events = this.getOrganizerEventsValue();
    const index = events.findIndex((e) => e.id === eventId);
    if (index !== -1) {
      events[index] = updatedEvent;
      this.setOrganizerEvents(events);
    }
  }

  deleteOrganizerEvent(eventId: number): void {
    const events = this.getOrganizerEventsValue();
    const filtered = events.filter((e) => e.id !== eventId);
    this.setOrganizerEvents(filtered);
  }

  getOrganizerEventById(eventId: number): OrganizerEvent | undefined {
    const events = this.getOrganizerEventsValue();
    return events.find((e) => e.id === eventId);
  }

  // ===== My Tickets Management =====
  setMyTickets(tickets: MyTicket[]): void {
    this.myTicketsSubject.next(tickets);
    this.syncToStorage();
  }

  getMyTicketsValue(): MyTicket[] {
    return this.myTicketsSubject.value;
  }

  getMyTickets(): MyTicket[] {
    try {
      const data = localStorage.getItem('my_tickets');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting my tickets:', error);
      return [];
    }
  }

  addMyTicket(ticket: MyTicket): void {
    const tickets = this.getMyTicketsValue();
    tickets.push(ticket);
    this.setMyTickets(tickets);
  }

  // ===== Waitlist Management =====
  setWaitlist(waitlist: WaitlistEntry[]): void {
    this.waitlistSubject.next(waitlist);
    this.syncToStorage();
  }

  getWaitlistValue(): WaitlistEntry[] {
    return this.waitlistSubject.value;
  }

  getWaitlist(): WaitlistEntry[] {
    try {
      const data = localStorage.getItem('waitlist');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting waitlist:', error);
      return [];
    }
  }

  addWaitlistEntry(entry: WaitlistEntry): void {
    const waitlist = this.getWaitlistValue();
    waitlist.push(entry);
    this.setWaitlist(waitlist);
  }

  removeWaitlistEntry(entryId: string): void {
    const waitlist = this.getWaitlistValue();
    const filtered = waitlist.filter((e) => e.id !== entryId);
    this.setWaitlist(filtered);
  }

  getWaitlistByEventId(eventId: number): WaitlistEntry[] {
    const waitlist = this.getWaitlistValue();
    return waitlist.filter((e) => e.eventId === eventId);
  }

  // ===== Organizer Applications Management =====
  setOrganizerApplications(applications: OrganizerApplication[]): void {
    this.organizerApplicationsSubject.next(applications);
    this.syncToStorage();
  }

  getOrganizerApplicationsValue(): OrganizerApplication[] {
    return this.organizerApplicationsSubject.value;
  }

  getOrganizerApplications(): OrganizerApplication[] {
    try {
      const data = localStorage.getItem('organizer_applications');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting organizer applications:', error);
      return [];
    }
  }

  addOrganizerApplication(application: OrganizerApplication): void {
    const applications = this.getOrganizerApplicationsValue();
    applications.push(application);
    this.setOrganizerApplications(applications);
  }

  // ===== Synchronization with localStorage =====
  private syncToStorage(): void {
    try {
      const loggedUser = this.loggedUserSubject.value;
      if (loggedUser) {
        localStorage.setItem('loggedUser', JSON.stringify(loggedUser));
      } else {
        localStorage.removeItem('loggedUser');
      }

      const userRole = this.userRoleSubject.value;
      if (userRole) {
        localStorage.setItem('user_role', userRole);
      } else {
        localStorage.removeItem('user_role');
      }

      const organizerEvents = this.organizerEventsSubject.value;
      localStorage.setItem('organizer_events', JSON.stringify(organizerEvents));

      const myTickets = this.myTicketsSubject.value;
      localStorage.setItem('my_tickets', JSON.stringify(myTickets));

      const waitlist = this.waitlistSubject.value;
      localStorage.setItem('waitlist', JSON.stringify(waitlist));

      const applications = this.organizerApplicationsSubject.value;
      localStorage.setItem('organizer_applications', JSON.stringify(applications));
    } catch (error) {
      console.error('Error syncing to localStorage:', error);
    }
  }

  // ===== Clear All Data =====
  clearAllData(): void {
    this.loggedUserSubject.next(null);
    this.userRoleSubject.next(null);
    this.organizerEventsSubject.next([]);
    this.myTicketsSubject.next([]);
    this.waitlistSubject.next([]);
    this.organizerApplicationsSubject.next([]);
    this.syncToStorage();
  }
}
