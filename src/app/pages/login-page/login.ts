import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginPageComponent {
  role: string = 'attendee';
  email: string = '';
  password: string = '';

  DUMMY_USERS = [
    { email: 'admin@ticketix.com', password: 'admin123', role: 'admin' },
    { email: 'organizer@ticketix.com', password: 'org123', role: 'organizer' },
    { email: 'user@ticketix.com', password: 'user123', role: 'attendee' },
  ];

  constructor(private storageService: StorageService) {}

  setRole(role: string) {
    this.role = role;
  }

  login() {
    const user = this.DUMMY_USERS.find(
      (u) => u.email === this.email && u.password === this.password
    );

    if (!user) {
      alert('Invalid email or password!');
      return;
    }

    if (user.role !== this.role) {
      alert(`Invalid role! This account is for ${user.role}, but you selected ${this.role}.`);
      return;
    }

    this.storageService.setUserRole(this.role);

    this.storageService.setLoggedUser({
      email: this.email,
      role: user.role,
    });

    if (this.role === 'attendee') {
      alert('Logged in as Attendee');
      window.location.href = '/';
    }

    if (this.role === 'organizer') {
      alert('Logged in as Event Organizer');
      window.location.href = '/organizer-dashboard';
    }

    if (this.role === 'admin') {
      alert('Logged in as Admin');
      window.location.href = '/admin-dashboard';
    }
  }
}
