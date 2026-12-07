import {Component, OnInit} from '@angular/core';
import {Pays} from "../../entity/Pays";
import {finalize} from "rxjs";
import {ToastrService} from "ngx-toastr";
import {DataService} from "../../service/data/data.service";
import {PaysService} from "../../service/pays/pays.service";
import {Proprietaire} from "../../entity/Proprietaire";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {BaseComponent} from "../base/base.component";
import {NavigationService} from "../../service/navigation/navigation.service";

@Component({
  selector: 'app-proprietaire-list',
  templateUrl: './proprietaire-list.component.html',
  styleUrl: './proprietaire-list.component.scss'
})
export class ProprietaireListComponent extends BaseComponent implements OnInit {

  proprietaire: Proprietaire
  proprietaires: Proprietaire[]
  pays: Pays[]
  idProprietaire: number = 0

  currentFonction: {} = {}
  currentIndex = -1

  constructor(
    private proprietaireService: ProprietaireService,
    public userRoleService: UserRoleService,
    dataService: DataService,
    private navigationService: NavigationService,
    private toastrService: ToastrService,
    private paysService: PaysService
  ) {
    super(dataService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.getAllProprietaire()
  }

  getAllPays(){
    this.paysService.getAll().subscribe({
      next:paysFromApi => {
        this.pays = paysFromApi
      },
      error:error => console.log(error)
    })
  }

  getAllProprietaire(){
    this.proprietaireService.getAll().subscribe({
      next:proprietairesFromApi => {
        this.proprietaires = proprietairesFromApi
      },
      error:error => console.log(error)
    })
  }

  changerStatutProprietaire(idProprietaire: any): void {
    this.proprietaireService.changerEtatProprietaire(idProprietaire).pipe(
      finalize(() => this.getAllProprietaire())
    ).subscribe({
      next: user => {
        const message = user.state === 'Active'
          ? 'Propriétaire activé avec succès !'
          : 'Propriétaire désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors du changement de statut du proprietaire."
        );
      }
    });
  }

  desactiverProprietaire(idProprietaire: any) {
    this.proprietaireService.activerOuDesactiverProprietaire(idProprietaire).pipe(
      finalize(() => this.getAllProprietaire())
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
    this.navigationService.home()
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.proprietaires.sort((a, b) => {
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
    this.getAllProprietaire()
  }

}
