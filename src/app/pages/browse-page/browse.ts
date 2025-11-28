import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-browse-events',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './browse.html',
  styleUrls: ['./browse.css']
})
export class BrowseEventPage {

  events: any[] = [];

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    this.events = this.storageService.getOrganizerEventsValue();
  }
}
