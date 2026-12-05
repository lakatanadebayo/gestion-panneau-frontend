import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {ReservationPanneauComponent} from "../../../component/reservation-panneau/reservation-panneau.component";


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild([
      {path: '', component: ReservationPanneauComponent}
    ])
  ],
  exports: [RouterModule]
})
export class ReservationPanneauRoutingModule { }
