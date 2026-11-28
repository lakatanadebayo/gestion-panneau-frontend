import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {ProprietaireListComponent} from "../../../component/proprietaire-list/proprietaire-list.component";


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild([
      {path: '', component: ProprietaireListComponent}
    ])
  ],
  exports: [RouterModule]
})
export class ProprietaireListRoutingModule { }
