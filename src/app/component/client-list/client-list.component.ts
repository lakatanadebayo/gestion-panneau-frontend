import {Component, OnInit} from '@angular/core';
import {Pays} from "../../entity/Pays";
import {finalize} from "rxjs";
import {ToastrService} from "ngx-toastr";
import {DataService} from "../../service/data/data.service";
import {PaysService} from "../../service/pays/pays.service";
import {Router} from "@angular/router";
import {Client} from "../../entity/Client";
import {ClientService} from "../../service/client/client.service";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {BaseComponent} from "../base/base.component";

@Component({
  selector: 'app-client-list',
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.scss'
})
export class ClientListComponent extends BaseComponent implements OnInit {

  client: Client
  clients: Client[]
  pays: Pays[]
  idClient: number = 0

  currentFonction: {} = {}
  currentIndex = -1

  constructor(
    private clientService: ClientService,
    private toastrService: ToastrService,
    public userRoleService: UserRoleService,
    dataService: DataService,
    private paysService: PaysService,
    private router: Router
  ) {
    super(dataService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.getAllClient()
  }

  getAllPays() {
    this.paysService.getAll().subscribe({
      next: paysFromApi => {
        this.pays = paysFromApi
      },
      error: error => console.log(error)
    })
  }

  getAllClient() {
    this.clientService.getAll().subscribe({
      next: clientsFromApi => {
        this.clients = clientsFromApi
      },
      error: error => console.log(error)
    })
  }

  changerStatutClient(idClient: any): void {
    this.clientService.changerEtatClient(idClient).pipe(
      finalize(() => this.getAllClient())
    ).subscribe({
      next: user => {
        const message = user.state === 'Active'
          ? 'Utilisateur activé avec succès !'
          : 'Utilisateur désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors du changement de statut de l'utilisateur."
        );
      }
    });
  }

  desactiverClient(idClient: any) {
    this.clientService.activerOuDesactiverClient(idClient).pipe(
      finalize(() => this.getAllClient())
    ).subscribe({
      next: user => {
        const message = user.isDeleted === true
          ? 'Utilisateur activé avec succès !'
          : 'Utilisateur désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors de l'activation ou de la désactivation de l'utilisateur."
        );
      }
    });
  }

  home() {
    this.dataService.setIsUpdateProcess(false)
    this.router.navigate(['app/home'])
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.clients.sort((a, b) => {
      const valA = a[column]?.toString().toLowerCase() || '';
      const valB = b[column]?.toString().toLowerCase() || '';

      if (this.sortDirection === 'asc') {
        return valA.localeCompare(valB);
      } else {
        return valB.localeCompare(valA);
      }
    });
  }

  protected loadData(): void {
    this.getAllClient()
  }

}
