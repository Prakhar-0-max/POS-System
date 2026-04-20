import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Navbar } from './components/navbar/navbar';
import { Sidebar } from './components/sidebar/sidebar';
import { LoadingSpinner } from './components/loading-spinner/loading-spinner';

@NgModule({
  declarations: [Navbar, Sidebar, LoadingSpinner],
  imports: [CommonModule, RouterModule],
  exports: [Navbar, Sidebar, LoadingSpinner, CommonModule, RouterModule]
})
export class SharedModule {}
