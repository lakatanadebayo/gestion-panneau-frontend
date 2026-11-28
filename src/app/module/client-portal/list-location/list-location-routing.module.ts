import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {ListLocationComponent} from "../../../component/list-location/list-location.component";


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild([
      {path: '', component: ListLocationComponent}
    ])
  ],
  exports: [RouterModule]
})
export class ListLocationRoutingModule { }
