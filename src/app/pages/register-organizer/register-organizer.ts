import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-register-organizer',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register-organizer.html',
  styleUrls: ['./register-organizer.css']
})
export class RegisterOrganizer {

  name: string = '';
  email: string = '';
  phone: string = '';
  organization: string = ''; 
  description: string = '';

  constructor(private storageService: StorageService) {}

  submitForm() {

    if (!this.name.trim()) {
      alert("Full Name is required.");
      return;
    }

    if (!this.email.trim()) {
      alert("Email is required.");
      return;
    }

    if (!this.phone.trim()) {
      alert("Phone Number is required.");
      return;
    }

    if (!this.description.trim()) {
      alert("Please describe why you want to become an organizer.");
      return;
    }

    const applications = this.storageService.getOrganizerApplicationsValue();

    applications.push({
      id: 'APP' + Date.now(),
      name: this.name,
      email: this.email,
      phone: this.phone,
      organization: this.organization,
      description: this.description,
      status: "pending",
      appliedAt: new Date().toISOString()
    });

    this.storageService.setOrganizerApplications(applications);

    alert("Your organizer application has been submitted.\nPlease wait for admin approval.");

    window.location.href = '/';
  }

}
