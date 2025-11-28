import { Component } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../shared/services/storage.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  user: any = null;

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    this.user = this.storageService.getLoggedUserValue();
  }

  logout() {
    this.storageService.clearLoggedUser();
    window.location.href = '/login';
  }

}
