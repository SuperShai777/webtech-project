import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  data: any[] = [];

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    this.data = this.storageService.getOrganizerEventsValue();

    this.data = this.data.slice(0, 6);
  }
}
