import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsRoutingModule } from './reports-routing-module';
import { ReportsPage } from './components/reports-page/reports-page';

@NgModule({
  declarations: [
    ReportsPage
  ],
  imports: [
    CommonModule,
    ReportsRoutingModule
  ]
})
export class ReportsModule { }
