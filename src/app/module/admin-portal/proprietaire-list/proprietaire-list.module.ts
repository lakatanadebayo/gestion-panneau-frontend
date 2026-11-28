import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HttpClientModule} from "@angular/common/http";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgxPaginationModule} from "ngx-pagination";
import {UserModule} from "../user/user.module";
import {ProprietaireListComponent} from "../../../component/proprietaire-list/proprietaire-list.component";
import {ProprietaireListRoutingModule} from "./proprietaire-list-routing.module";


@NgModule({
  declarations: [
    ProprietaireListComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    ProprietaireListRoutingModule,
    UserModule
  ]
})
export class ProprietaireListModule { }
