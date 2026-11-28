import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {ClientListComponent} from "../../../component/client-list/client-list.component";


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild([
      {path: '', component: ClientListComponent}
    ])
  ],
  exports: [RouterModule]
})
export class ClientListRoutingModule { }
