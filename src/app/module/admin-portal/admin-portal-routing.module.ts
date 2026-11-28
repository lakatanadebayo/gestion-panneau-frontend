import {NgModule} from '@angular/core';
import {RouterModule} from "@angular/router";
import {AdminPortalComponent} from "../../component/admin-portal/admin-portal.component";
import {authGuard} from "../../service/auth-guard/auth-guard.service";


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild([
      { path: 'client-list', loadChildren: () => import('./client-list/client-list.module').then(m => m.ClientListModule)},
      { path: 'proprietaire-list', loadChildren: () => import('./proprietaire-list/proprietaire-list.module').then(m => m.ProprietaireListModule)},
      { path: 'user', loadChildren: () => import('./user/user.module').then(m => m.UserModule), canActivate: [authGuard]},
      {path: '', component: AdminPortalComponent}
    ])
  ],
  exports: [RouterModule]
})
export class AdminPortalRoutingModule { }
