import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HttpClientModule} from "@angular/common/http";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgxPaginationModule} from "ngx-pagination";
import {UserModule} from "../../admin-portal/user/user.module";
import {ReservationPanneauComponent} from "../../../component/reservation-panneau/reservation-panneau.component";
import {ReservationPanneauRoutingModule} from "./reservation-panneau-routing.module";


@NgModule({
  declarations: [
    ReservationPanneauComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    ReservationPanneauRoutingModule,
    UserModule
  ]
})
export class ReservationPanneauModule { }
