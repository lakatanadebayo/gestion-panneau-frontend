import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {LocationComponent} from "../../../component/location/location.component";
import {HttpClientModule} from "@angular/common/http";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgxPaginationModule} from "ngx-pagination";
import {LocationRoutingModule} from "../location/location-routing.module";
import {UserModule} from "../../admin-portal/user/user.module";
import {ListLocationComponent} from "../../../component/list-location/list-location.component";
import {ListLocationRoutingModule} from "./list-location-routing.module";



@NgModule({
  declarations: [
    ListLocationComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    ListLocationRoutingModule,
    UserModule
  ]
})
export class ListLocationModule { }
