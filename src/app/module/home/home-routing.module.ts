import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {HomeComponent} from "../../component/home/home.component";


@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        component: HomeComponent,
        children: [
          {
            path: 'reservation',
            loadChildren: () =>
              import('./reservation-panneau/reservation-panneau.module')
                .then(m => m.ReservationPanneauModule)
          }
        ]
      }
    ])
  ],
  exports: [RouterModule]
})
export class HomeRoutingModule {}
