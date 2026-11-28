import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HttpClientModule} from "@angular/common/http";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgxPaginationModule} from "ngx-pagination";
import {UserModule} from "../user/user.module";
import {ClientListComponent} from "../../../component/client-list/client-list.component";
import {ClientListRoutingModule} from "./client-list-routing.module";


@NgModule({
  declarations: [
    ClientListComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    ClientListRoutingModule,
    UserModule
  ]
})
export class ClientListModule { }
